'use client';

const radioClassName = 'relative size-[20px] flex-none rounded-[20px] border bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';
const selectedRadioClassName = 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';
const otherRadioClassName = 'border-[var(--prot-color-border-control)] dark:border-[var(--prot-dark-border-control)]';

export default function ReasonRadioGroup({labels, value, onChange, className, optionClassName, ariaLabel, labelledBy}) {
    return (
        <div role="radiogroup" aria-label={ariaLabel} aria-labelledby={labelledBy} className={`flex flex-col rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[18px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {Object.entries(labels).map(([reason, label]) => {
                const isSelected = reason === value;

                return (
                    <button key={reason} type="button" role="radio" aria-checked={isSelected} onClick={() => onChange(reason)} className={`relative flex w-full cursor-pointer items-center gap-[10px] text-left before:absolute before:inset-x-0 ${optionClassName}`}>
                        <span className={`${radioClassName} ${isSelected ? selectedRadioClassName : otherRadioClassName}`}>
                            {isSelected && <span className="absolute top-1/2 left-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-[5px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                        </span>
                        <span className="min-w-0 font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{label}</span>
                    </button>
                );
            })}
        </div>
    );
}
