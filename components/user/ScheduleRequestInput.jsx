import {useId} from "react";

const REQUEST_MAX_LENGTH = 200;

export default function ScheduleRequestInput({registration, length}) {
    const inputId = useId();

    return (
        <section>
            <label htmlFor={inputId} className="block font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">요청 사항</label>
            <div className="relative mt-[13px] h-[80px] rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                <textarea
                    id={inputId}
                    maxLength={REQUEST_MAX_LENGTH}
                    {...registration}
                    className="block h-[55px] w-full resize-none bg-transparent px-[15px] pt-[15px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] outline-none dark:text-[color:var(--prot-dark-text-secondary)]"
                />
                <span className="absolute top-[58px] right-[35px] font-extrabold whitespace-nowrap text-[11px] leading-[normal] text-[color:var(--prot-color-text-primary)] dark:top-[56.78px] dark:right-[19px] dark:text-[color:var(--prot-dark-text-primary)]">{`${length} / ${REQUEST_MAX_LENGTH}`}</span>
            </div>
        </section>
    );
}
