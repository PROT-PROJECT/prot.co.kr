import {Capacitor} from "@capacitor/core";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

/*
 * 기기 카메라로 사진 찍기 (Capacitor Camera 플러그인 @capacitor/camera, 회원앱, 트레이너앱 대화의 카메라 버튼. hooks/useConversationCamera)
 * 앱 빌드에 플러그인이 들어가야(npx cap sync 뒤 앱 빌드) 쓴다. 웹 브라우저와 플러그인이 없는 예전 앱 빌드는 isCameraPluginAvailable 이 false 라
 *   부르는 쪽이 사진 촬영 입력(input type="file" capture)을 연다
 * 찍은 사진은 긴 변 1920px, 품질 80 으로 줄여 받고 갤러리에는 저장하지 않는다 (대화 사진은 200px 로 보이고 누르면 원본을 연다)
 * 안드로이드는 카메라 앱을 따로 띄워서, 찍는 동안 메모리가 모자라 앱이 꺼지면 찍은 사진은 보내지 않는다 (App 플러그인의 appRestoredResult 로 되살리지 않는다)
 * 플러그인 8.x 에서 getPhoto 는 다음 메이저 버전에서 빠질 예정(deprecated)이다. 새 takePhoto 는 사진을 기기 파일 주소(webPath)로만 주어,
 *   서버 주소(server.url)의 화면을 띄우는 이 앱에서 그 주소를 읽는 방법을 확인한 뒤에 바꾼다. 지금은 base64 를 주는 getPhoto 를 쓴다
 */

// 사진 찍기 결과 (takeCameraPhoto 의 status)
export const CAMERA_PHOTO_RESULT = {
    // 찍었다 (file 을 같이 준다)
    taken: 'taken',
    // 찍지 않고 카메라를 닫았다
    cancelled: 'cancelled',
    // 카메라 권한을 거절했다. 다시 허용하려면 휴대폰 설정에서 바꿔야 한다
    permissionDenied: 'permission_denied',
};

// 찍지 않고 닫았을 때, 카메라 권한을 거절했을 때 플러그인이 내는 오류 문구 (@capacitor/camera 8 의 안드로이드, iOS 구현)
const CANCELLED_ERROR_MESSAGE = 'User cancelled photos app';
const PERMISSION_DENIED_ERROR_MESSAGE = 'User denied access to camera';

// 기기 카메라 플러그인을 쓸 수 있는지 (앱이고 앱 빌드에 플러그인이 있다)
// 사진 촬영 입력은 누른 직후에만 열려서, 부르는 쪽이 기다리지 않고 바로 고르게 동기로 본다
export const isCameraPluginAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Camera');

// base64 로 받은 사진을 보낼 파일로 바꾼다. 서버가 확장자로도 사진 형식을 보아서 이름에 형식(jpeg 등)을 붙인다
const toPhotoFile = (base64String, format) => {
    const bytes = Uint8Array.from(atob(base64String), character => character.charCodeAt(0));
    return new File([bytes], `camera-${Date.now()}.${format}`, {type: `image/${format}`});
};

/*
 * 카메라를 열어 사진을 찍는다 (isCameraPluginAvailable 이 true 일 때만 부른다). {status, file}
 * 기기 파일 주소(webPath)가 아니라 base64 로 받는다. 앱이 서버 주소(server.url)의 화면을 띄워서, 화면에서 기기 파일 주소를 읽는 것보다 단순하다
 * 찍지 않고 닫았거나 권한을 거절한 것 밖의 실패(카메라가 없는 기기 등)는 그대로 던진다
 */
export const takeCameraPhoto = async () => {
    const {plugin: camera} = await loadNativePlugin('Camera', () => import("@capacitor/camera"));
    const {CameraResultType, CameraSource} = await import("@capacitor/camera");

    try {
        const photo = await camera.getPhoto({
            source: CameraSource.Camera,
            resultType: CameraResultType.Base64,
            quality: 80,
            width: 1920,
            height: 1920,
            correctOrientation: true,
            saveToGallery: false,
        });

        return {status: CAMERA_PHOTO_RESULT.taken, file: toPhotoFile(photo.base64String, photo.format)};
    } catch (error) {
        if (error.message === CANCELLED_ERROR_MESSAGE) return {status: CAMERA_PHOTO_RESULT.cancelled};
        if (error.message === PERMISSION_DENIED_ERROR_MESSAGE) return {status: CAMERA_PHOTO_RESULT.permissionDenied};
        throw error;
    }
};
