/*
 * 보내지 못한 메시지 말풍선 아래 줄 (낙관적 UI, useSendConversationMessage). 회원앱, 트레이너앱 대화와 대표 웹 대화 패널이 같이 쓴다
 * Figma 에 없는 모습이라 caption 글자로 '보내지 못했어요' 안내와 다시 보내기, 삭제 버튼을 둔다 (퍼블리싱 결정)
 * 두 버튼은 12px 떨어져 있어 누르는 영역을 44px 로 넓혀도(touch-target) 겹치지 않는다
 * onRetry: 다시 보내기, onDiscard: 지우기, className: 말풍선과의 간격, 오른쪽 여백
 * isRetryDisabled: 다시 보내도 서버가 거절하는 동안(상대를 차단한 대화) 다시 보내기를 막는다. 지우기는 그대로 둔다
 */

// 보내는 중인 말풍선 줄의 흐림. 세 화면이 보내는 중 말풍선에 같이 쓴다
export const sendingMessageClassName = 'opacity-60';

const actionButtonClassName = 'relative cursor-pointer font-semibold text-[color:var(--prot-color-text-secondary)] touch-target dark:text-[color:var(--prot-dark-text-secondary)]';

export default function UnsentMessageActions({onRetry, onDiscard, isRetryDisabled = false, className}) {
    return (
        <div className={`flex items-center justify-end gap-[12px] font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${className}`}>
            <span className="text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-feedback-error)]">보내지 못했어요</span>
            <button type="button" onClick={onRetry} disabled={isRetryDisabled} className={`${actionButtonClassName} disabled:cursor-default disabled:opacity-40`}>다시 보내기</button>
            <button type="button" onClick={onDiscard} className={actionButtonClassName}>삭제</button>
        </div>
    );
}
