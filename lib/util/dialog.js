export const APP_ALERT_EVENT = 'app-alert';

export const APP_CONFIRM_EVENT = 'app-confirm';

const toBrowserMessage = (title, description) => (description ? `${title}\n${description}` : title);

// 알림을 닫으면 끝난다. 화면을 옮기기 전에 읽게 하려면 await 한다
export const showAlert = ({title, description = null, buttonLabel}) => new Promise(resolve => {
    const event = new CustomEvent(APP_ALERT_EVENT, {detail: {title, description, buttonLabel, onClose: resolve}, cancelable: true});
    const isHandled = !window.dispatchEvent(event);

    if (!isHandled) {
        alert(toBrowserMessage(title, description));
        resolve();
    }
});

export const showConfirm = ({title, description = null, confirmLabel, cancelLabel = '닫기', isDestructive = false, policy = null}) => new Promise(resolve => {
    const event = new CustomEvent(APP_CONFIRM_EVENT, {detail: {title, description, confirmLabel, cancelLabel, isDestructive, policy, resolve}, cancelable: true});
    const isHandled = !window.dispatchEvent(event);

    if (!isHandled) resolve(window.confirm(toBrowserMessage(title, description)));
});
