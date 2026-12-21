import {useState} from "react";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import {DEVICE_LOCATION_FAILED_ALERT} from "@/lib/util/constants";
import {getDeviceLocation} from "@/lib/util/deviceLocation";
import {showAlert} from "@/lib/util/dialog";

export default function useDeviceLocationRequest() {
    const [isLocating, setIsLocating] = useState(false);
    const [answerAgreement, setAnswerAgreement] = useState(null);
    const {isLocationAgreed, agreeMutation} = useLocationAgreement();

    const askAgreement = () => new Promise(resolve => setAnswerAgreement(() => resolve));

    const closeAgreement = (isAgreed) => {
        answerAgreement(isAgreed);
        setAnswerAgreement(null);
    };

    const requestLocation = async () => {
        if (!isLocationAgreed && !await askAgreement()) return null;

        setIsLocating(true);
        try {
            return await getDeviceLocation();
        } catch (error) {
            console.error(error);
            showAlert(DEVICE_LOCATION_FAILED_ALERT);
            return null;
        } finally {
            setIsLocating(false);
        }
    };

    const agreementModalProps = {
        isOpen: answerAgreement !== null,
        onClose: () => {
            if (!agreeMutation.isPending) closeAgreement(false);
        },
        onAgree: () => agreeMutation.mutate(undefined, {onSuccess: () => closeAgreement(true)}),
        isAgreePending: agreeMutation.isPending,
    };

    return {isLocating, requestLocation, agreementModalProps};
}
