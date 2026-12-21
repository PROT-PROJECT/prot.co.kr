import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const buttonClassName = `mt-[9.33px] h-[52px] w-full outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-solid focus-visible:outline-[rgba(245,67,54,0.4)] ${labelClassName}`;

export default function ScheduleSubmitBar({summary, price, canSubmit, onSubmit, children, ...buttonProps}) {
    return (
        <div className={`${fixedBottomClassName} ${bottomFadeClassName} bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[9.34px] pb-[calc(24px+env(safe-area-inset-bottom))]`}>
            <div className="absolute inset-x-0 bottom-full h-[16px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"/>
            <div className={`flex h-[20px] items-start justify-between gap-[12px] px-[10px] ${bodySmallClassName}`}>
                <p className="min-w-0 truncate font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{summary}</p>
                <p className="relative top-[0.33px] flex-none font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{price}</p>
            </div>
            <button type="button" disabled={!canSubmit} onClick={onSubmit} className={`${buttonClassName} ${canSubmit ? primaryButtonClassName : disabledPrimaryButtonClassName}`} {...buttonProps}>
                {children}
            </button>
        </div>
    );
}
