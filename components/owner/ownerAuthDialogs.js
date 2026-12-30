import {showAlert, showConfirm} from "@/lib/util/dialog";

// 대표 웹 휴대폰 인증 실패 창 (Figma 11 · 가입·인증·계정 복구). useContactVerification 의 onSendError, onVerifyError, onExpire 로 넘긴다
const SEND_TOO_SOON_MESSAGE = '잠시 후 다시 시도해주세요.';
const WRONG_CODE_MESSAGE = '유효하지 않은 인증번호입니다.';

const showOffline = async (retry) => {
    if (await showConfirm({title: '연결이 끊겼습니다', description: '네트워크 연결을 확인해 주세요. 입력한 정보를 유지한 채 인증 상태를 다시 확인할 수 있습니다.', confirmLabel: '다시 확인', cancelLabel: '돌아가기'})) retry();
};

const askResend = async ({title, description, resend, changeNumber}) => {
    const answer = await showConfirm({title, description, confirmLabel: '인증번호 다시 받기', cancelLabel: '번호 변경'});
    if (answer === true) resend();
    else if (answer === false) changeNumber();
};

export const getVerificationDialogs = (changeNumber) => ({
    onSendError: async (error, resend) => {
        if (!(error.response?.status < 500)) return showOffline(resend);
        const {message} = error.response.data;
        if (message === SEND_TOO_SOON_MESSAGE) {
            return showAlert({title: '잠시 후 다시 요청해 주세요', description: '문자가 늦게 도착할 수 있습니다. 먼저 수신된 문자를 확인해 주세요.', buttonLabel: '인증 화면으로'});
        }
        const answer = await showConfirm({title: '문자를 보내지 못했습니다', description: message, confirmLabel: '다시 보내기', cancelLabel: '번호 변경'});
        if (answer === true) resend();
        else if (answer === false) changeNumber();
    },
    onVerifyError: async (error, {resend, retry}) => {
        if (!(error.response?.status < 500)) return showOffline(retry);
        const {message} = error.response.data;
        if (message !== WRONG_CODE_MESSAGE) return askResend({title: '인증번호를 다시 받아 주세요', description: message, resend, changeNumber});
        const answer = await showConfirm({title: '인증번호가 맞지 않습니다', description: '가장 최근에 받은 문자에서 번호를 다시 확인해 주세요.', confirmLabel: '다시 확인', cancelLabel: '다시 받기'});
        if (answer === false) resend();
    },
    onExpire: (resend) => askResend({title: '입력 시간이 지났습니다', description: '인증번호를 다시 받아 주세요. 입력한 정보는 유지됩니다.', resend, changeNumber}),
});
