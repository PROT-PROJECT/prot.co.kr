import {useRef, useState} from "react";
import {CAMERA_PHOTO_RESULT, isCameraPluginAvailable, takeCameraPhoto} from "@/lib/util/deviceCamera";
import {showAlert} from "@/lib/util/dialog";

const CAMERA_FAILED_ALERT = {title: '카메라를 열 수 없어요', description: '잠시 뒤 다시 누르시거나 사진 버튼으로 사진을 골라 보내주세요.'};

export default function useConversationCamera({appName, onPhoto}) {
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
