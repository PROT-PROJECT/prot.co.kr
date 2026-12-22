import ThemeImg from "@/components/ThemeImg";

// 대표 웹 센터 가입 단계 표시 (헬스장 정보, 계정 만들기, 코드 발급). Figma 센터 가입 · 헬스장 정보(1:14450), 코드 발급 완료(1:14519)
// 지난 단계는 체크 원과 빨간 선, 지금 단계는 테두리 원과 번호, 남은 단계는 회색 원과 번호로 그린다
// 다크 시안은 지나지 않은 선을 흰 글자색(text/primary)으로 그렸고 그대로 따른다
// 칸 이름은 원보다 0.33px 아래, 선은 원 위에서 10.5px 아래에 있다
// Figma 는 선을 앞 칸 이름 끝 0.91px 뒤에서 그어 이름에 붙어보여서, 뒤 원과의 간격과 같은 8px 띄운다 (사용자 지시 12-01)
// currentStep: 지금 단계 번호 (1~3)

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
