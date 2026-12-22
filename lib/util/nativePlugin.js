/*
 * 앱(Capacitor 웹뷰)에서만 쓰는 네이티브 플러그인을 불러온다 (브라우저에서만 부른다)
 * 앱이 아니거나(웹 브라우저) 앱 빌드에 그 플러그인이 없으면(플러그인을 넣기 전 예전 앱 빌드) null 이라 부르는 쪽이 아무것도 하지 않는다
 * 앱 이벤트(hooks/useAppPluginListener), 기기 푸시(lib/util/pushNotifications), 스플래시(lib/util/splashScreen), 기기 카메라(lib/util/deviceCamera)가 쓴다
 *   기기 위치(lib/util/deviceLocation)는 웹에서도 플러그인의 웹 구현을 써서 이 함수를 쓰지 않는다
 * 플러그인은 {plugin} 에 담아 돌려준다. Capacitor 플러그인 객체는 없는 속성(then 등)도 플러그인 메서드로 답해서,
 *   Promise 결과로 그대로 돌려주면(async 함수의 return, then 콜백의 return) Promise 가 플러그인의 then() 을 불러 'not implemented' 오류가 나고 기다리는 쪽이 끝나지 않는다
 * pluginName: Capacitor 에 등록된 플러그인 이름이자 모듈에서 내보내는 이름 ('App', 'PushNotifications', 'SplashScreen')
 * importModule: 플러그인 모듈을 불러오는 함수. 번들러가 찾을 수 있게 동적 import 경로를 글자 그대로 쓴 함수를 부르는 쪽이 넘긴다 (() => import("@capacitor/app"))
 */
export const loadNativePlugin = async (pluginName, importModule) => {
    const {Capacitor} = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable(pluginName)) return null;

    const pluginModule = await importModule();
    return {plugin: pluginModule[pluginName]};
};
