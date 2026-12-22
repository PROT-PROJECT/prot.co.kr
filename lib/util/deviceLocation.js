// 기기 위치를 기다리는 최대 시간(ms)
const locationTimeoutMs = 10000;

// 받아 둔 위치를 다시 쓰는 시간(ms). 짧은 사이에 여러 화면이 위치를 물어도 기기에 다시 묻지 않는다
const locationMaxAgeMs = 60000;

const positionOptions = {enableHighAccuracy: false, timeout: locationTimeoutMs, maximumAge: locationMaxAgeMs};

const toLocation = (position) => ({latitude: position.coords.latitude, longitude: position.coords.longitude});

/*
 * 위치를 받는 Capacitor Geolocation 플러그인 (브라우저에서만 부른다). 플러그인을 쓸 수 없으면 null
 * 웹(PC, 휴대폰 브라우저)에서는 플러그인의 웹 구현이 브라우저 위치 API(navigator.geolocation)를 쓴다
 * 앱에서는 앱 빌드에 @capacitor/geolocation 이 들어가야(npx cap sync 뒤 앱 빌드) 쓸 수 있다. 플러그인이 없는 예전 앱 빌드는 null 이라 브라우저 위치 API 로 받는다
 *   앱의 위치 권한 선언(안드로이드 AndroidManifest 의 ACCESS_COARSE_LOCATION, ACCESS_FINE_LOCATION, iOS Info.plist 의 NSLocationWhenInUseUsageDescription)도 그 빌드에 있어야 한다
 * 플러그인은 {geolocation} 에 담아 돌려준다. Capacitor 플러그인 객체는 없는 속성(then 등)도 플러그인 메서드로 답해서,
 *   async 함수에서 그대로 돌려주면 Promise 가 Geolocation.then() 을 불러 'not implemented' 오류가 나고 기다리는 쪽이 끝나지 않는다
 */
const loadGeolocationPlugin = async () => {
    const {Capacitor} = await import("@capacitor/core");
    if (Capacitor.isNativePlatform() && !Capacitor.isPluginAvailable('Geolocation')) return null;

    const {Geolocation} = await import("@capacitor/geolocation");
    return {geolocation: Geolocation};
};

/*
 * 기기 위치 {latitude, longitude} (브라우저에서만 부른다). 권한이 없으면 기기가 권한을 묻는다
 * 권한을 거절했거나, 위치를 시간 안에 받지 못했거나, 위치를 받을 수 없는 환경(http 화면 등)이면 실패로 끝난다. 실패 안내는 부르는 쪽이 띄운다 (DEVICE_LOCATION_FAILED_ALERT)
 */
export const getDeviceLocation = async () => {
    const plugin = await loadGeolocationPlugin();
    if (plugin !== null) return toLocation(await plugin.geolocation.getCurrentPosition(positionOptions));

    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(position => resolve(toLocation(position)), reject, positionOptions);
    });
};

/*
 * 위치 권한을 이미 받았을 때만 기기 위치를 준다 (브라우저에서만 부른다). 권한을 받지 않았으면 묻지 않고 null
 * 거리처럼 없어도 되는 값에 쓴다. 화면을 열 때마다 권한 창이 뜨지 않게, 내 주변보기나 길찾기의 내 위치로 이동에서 한 번 허용한 사람에게만 거리를 보인다
 * 권한 상태를 알 수 없는 환경(권한 조회가 없는 브라우저, 플러그인이 없는 예전 앱 빌드)이나 위치를 받지 못하면 null 이다. 거리는 없어도 되는 값이라 실패는 콘솔에만 남긴다
 */
export const getGrantedDeviceLocation = async () => {
    try {
        const plugin = await loadGeolocationPlugin();
        if (plugin === null) return null;

        const permission = await plugin.geolocation.checkPermissions();
        if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') return null;

        return toLocation(await plugin.geolocation.getCurrentPosition(positionOptions));
    } catch (error) {
        console.error(error);
        return null;
    }
};
