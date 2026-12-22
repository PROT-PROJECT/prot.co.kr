import {useRef, useState} from "react";
import {CAMERA_PHOTO_RESULT, isCameraPluginAvailable, takeCameraPhoto} from "@/lib/util/deviceCamera";
import {showAlert} from "@/lib/util/dialog";

/*
 * 대화 입력 줄의 카메라 버튼 (회원앱 대화, 트레이너앱 대화. 사용자 지시 12-11)
 * 앱이면 기기 카메라(Capacitor Camera 플러그인)로 찍어 바로 보내고, 웹 브라우저와 플러그인이 없는 예전 앱 빌드는 사진 촬영 입력(capture)을 연다 (lib/util/deviceCamera)
 *   사진 촬영 입력은 누른 직후에만 열려서 기다리지 않고 연다. 찍지 않고 닫으면 아무것도 하지 않는다
 * 앱 이름은 카메라 권한을 거절했을 때 알림에 쓴다 (회원앱 PROT, 트레이너앱 PROT 트레이너. 두 앱의 기기 화면 이름이다)
 * appName: 앱 이름, onPhoto(file): 찍은 사진 보내기
 * 반환: captureInputRef(사진 촬영 입력에 건다), isCameraOpen(기기 카메라를 여는 중), openCamera(카메라 버튼을 누를 때)
 */

// 카메라를 열지 못했을 때 알림. 카메라가 없는 기기처럼 다시 눌러도 안 되는 때가 있어 사진 버튼으로 보내는 길을 같이 알린다
const CAMERA_FAILED_ALERT = {title: '카메라를 열 수 없어요', description: '잠시 뒤 다시 누르시거나 사진 버튼으로 사진을 골라 보내주세요.'};

export default function useConversationCamera({appName, onPhoto}) {
    // 기기 카메라를 여는 중 (찍고 돌아오거나 닫을 때까지). 그동안 카메라 버튼을 막아 카메라가 두 번 뜨지 않게 한다
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const captureInputRef = useRef(null);

    const openCamera = () => {
        if (!isCameraPluginAvailable()) {
            captureInputRef.current.click();
            return;
        }

        setIsCameraOpen(true);
        takeCameraPhoto()
            .then(result => {
                if (result.status === CAMERA_PHOTO_RESULT.taken) onPhoto(result.file);
                // 회원앱 체크인의 권한 안내와 같은 말투
                if (result.status === CAMERA_PHOTO_RESULT.permissionDenied) {
                    showAlert({title: '카메라 권한이 필요해요', description: `휴대폰 설정에서 ${appName} 앱의 카메라 권한을 허용한 뒤 다시 눌러주세요.`});
                }
            })
            .catch(error => {
                console.error('카메라를 열지 못했습니다.', error);
                showAlert(CAMERA_FAILED_ALERT);
            })
            .finally(() => setIsCameraOpen(false));
    };

    return {captureInputRef, isCameraOpen, openCamera};
}
