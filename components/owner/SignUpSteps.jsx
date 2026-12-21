import ThemeImg from "@/components/ThemeImg";

const steps = ['헬스장 정보', '계정 만들기', '코드 발급'];

const circleClassName = 'flex size-[22px] flex-none items-center justify-center rounded-[11px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-extrabold';
const labelClassName = 'mt-[0.33px] ml-[8px] whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export default function SignUpSteps({currentStep}) {
    return (
        <ol className="flex items-start">
            {steps.map((label, index) => {
                const step = index + 1;
                const isDone = step < currentStep;
                const isCurrent = step === currentStep;
                const isAfterDone = step - 1 < currentStep;
                return (
                    <li key={label} aria-current={isCurrent ? 'step' : undefined} className="flex items-start">
                        {index > 0 && (
                            <span className={`mt-[10.5px] mr-[8px] ml-[8px] h-px w-[28px] flex-none ${isAfterDone
                                ? 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]'
                                : 'bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]'}`}/>
                        )}
                        {isDone && (
                            <span className={`${circleClassName} bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]`}>
                                <ThemeImg className="size-[16px]" src="/images/owner-auth/icon_check.svg" darkSrc="/images/owner-auth/icon_check_dark.svg" width={16} height={16} alt="완료"/>
                            </span>
                        )}
                        {isCurrent && (
                            <span className={`${circleClassName} border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-4)] text-[color:var(--prot-color-text-accent-contrast)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]`}>{step}</span>
                        )}
                        {!isDone && !isCurrent && (
                            <span className={`${circleClassName} bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{step}</span>
                        )}
                        <span className={isDone || isCurrent
                            ? `${labelClassName} font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`
                            : `${labelClassName} font-semibold text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {label}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
