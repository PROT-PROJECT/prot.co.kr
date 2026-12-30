import {useState} from "react";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import {DEVICE_LOCATION_FAILED_ALERT} from "@/lib/util/constants";
import {getDeviceLocation} from "@/lib/util/deviceLocation";
import {showAlert, showConfirm} from "@/lib/util/dialog";

/*
 * 누르면 기기 위치를 묻는 버튼(길찾기 내 위치로 이동, 센터 고르기 내 주변보기)이 같이 쓴다
 * requestLocation(): 기기 위치 {latitude, longitude} 를 받아준다 (getDeviceLocation. 권한이 없으면 기기가 묻는다)
 *   위치기반서비스 이용약관에 동의하지 않은 계정이면 동의부터 받는다. 동의하지 않으면 위치를 묻지 않고 null 을 준다
 *   받지 못하면(권한 거절, 시간 초과) 이유를 콘솔에 남기고 '내 위치를 확인하지 못했어요' 알림을 띄운 뒤 null 을 준다
 * isLocating: 위치를 받는 중인지. 그동안 버튼을 잠근다
 * agreementModalProps: 쓰는 화면이 <LocationAgreementModal {...agreementModalProps}/> 로 같이 그린다
 */
// failedConfirm: 주면 알림 대신 이 확인 창을 띄우고, 확인을 누르면 다시 받는다
// onDenied: 권한을 거절해 못 받았을 때 알림 대신 할 일 (트레이너앱 Figma 09 위치 권한 거절)
export default function useDeviceLocationRequest({onDenied, failedConfirm = null} = {}) {
    const [isLocating, setIsLocating] = useState(false);
    // 동의 모달에서 누른 답을 기다리는 함수. 모달이 닫혀 있으면 null
    const [answerAgreement, setAnswerAgreement] = useState(null);
    const {isLocationAgreed, agreeMutation} = useLocationAgreement();

    const askAgreement = () => new Promise(resolve => setAnswerAgreement(() => resolve));

    const closeAgreement = (isAgreed) => {
        answerAgreement(isAgreed);
        setAnswerAgreement(null);
    };

    const requestLocation = async () => {
        if (!isLocationAgreed && !await askAgreement()) return null;

        return await locate();
    };

    // '다시 시도' 는 위치만 다시 받는다 (동의는 한 번만 묻는다)
    const locate = async () => {
        setIsLocating(true);
        try {
            return await getDeviceLocation();
        } catch (error) {
            console.error(error);
            // 권한 거절: 브라우저는 code 1, Capacitor 는 OS-PLUG-GLOC-0003. 위치 서비스 켜기 거절은 여기 들지 않는다
            if (onDenied && (error?.code === 1 || error?.code === 'OS-PLUG-GLOC-0003')) onDenied();
            else if (failedConfirm === null) showAlert(DEVICE_LOCATION_FAILED_ALERT);
            else if (await showConfirm(failedConfirm)) return await locate();
            return null;
        } finally {
            setIsLocating(false);
        }
    };

    const agreementModalProps = {
        isOpen: answerAgreement !== null,
        // 동의를 저장하는 중에는 닫지 않는다. 닫아도 동의가 저장된다
        onClose: () => {
            if (!agreeMutation.isPending) closeAgreement(false);
        },
        onAgree: () => agreeMutation.mutate(undefined, {onSuccess: () => closeAgreement(true)}),
        isAgreePending: agreeMutation.isPending,
    };

    return {isLocating, requestLocation, agreementModalProps};
}
