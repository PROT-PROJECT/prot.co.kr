export const APP_ALERT_EVENT = 'app-alert';

export const APP_CONFIRM_EVENT = 'app-confirm';

// 브라우저 창에 띄울 때는 제목과 안내를 줄을 바꿔 잇는다
const toBrowserMessage = (title, description) => (description ? `${title}\n${description}` : title);

// 알림을 닫으면 끝난다. 화면을 옮기기 전에 읽게 하려면 await 한다
export const showAlert = ({title, description = null, buttonLabel, detail, isCentered}) => new Promise(resolve => {
    const event = new CustomEvent(APP_ALERT_EVENT, {detail: {title, description, buttonLabel, detail, isCentered, onClose: resolve}, cancelable: true});
    const isHandled = !window.dispatchEvent(event);

    if (!isHandled) {
        alert(toBrowserMessage(title, description));
        resolve();
    }
});

export const showConfirm = ({title, description = null, confirmLabel, cancelLabel = '닫기', isDestructive = false, policy = null, detail, isCentered}) => new Promise(resolve => {
    const event = new CustomEvent(APP_CONFIRM_EVENT, {detail: {title, description, confirmLabel, cancelLabel, isDestructive, policy, detail, isCentered, resolve}, cancelable: true});
    const isHandled = !window.dispatchEvent(event);

    if (!isHandled) resolve(window.confirm(toBrowserMessage(title, description)));
});

// 저장 요청(skipAlert)이 실패한 때. 서버가 거절하면 그 문구를, 연결·서버 오류면 다시 저장할지 묻는다 (Figma 15 상품 / 저장 실패)
export const confirmRetrySave = async (error, retry) => {
    if (error.response?.status < 500) {
        showAlert({title: error.response.data.message});
        return;
    }
    // 추가(retry 없음)는 서버에 만들어졌는데 응답만 끊겼을 수 있어 다시 보내지 않는다
    if (!retry) {
        showAlert({title: '상품을 저장하지 못했습니다', description: '상품이 이미 만들어졌을 수 있어요. 목록을 확인한 뒤 없으면 다시 저장해 주세요.'});
        return;
    }
    if (await showConfirm({title: '상품을 저장하지 못했습니다', description: '입력한 상품명과 가격은 유지됩니다. 연결을 확인하고 다시 저장해 주세요.', confirmLabel: '다시 저장', cancelLabel: '돌아가기'})) retry();
};

// 차단 해제 실패 (1838:16446). 다시 시도를 누르면 true
export const askUnblockRetry = () => showConfirm({
    title: '차단을 해제하지 못했어요',
    description: '연결을 확인하고 다시 시도해 주세요.',
    confirmLabel: '다시 시도',
    cancelLabel: '취소',
});
