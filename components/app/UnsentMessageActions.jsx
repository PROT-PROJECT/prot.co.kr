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
