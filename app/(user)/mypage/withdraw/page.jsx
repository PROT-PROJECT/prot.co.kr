import BackButton from "@/components/app/BackButton";
import WithdrawForm from "@/components/user/WithdrawForm";
import WithdrawNotice from "@/components/user/WithdrawNotice";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        <div className="pb-[calc(96px+env(safe-area-inset-bottom))]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.87px]"/>
                <h1 className={`relative left-[0.5px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>회원 탈퇴</h1>
            </header>

            <main className="px-[24px]">
                <WithdrawNotice className="mt-[24px]"/>

                <p className={`mt-[24px] font-normal whitespace-pre-line ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                    {'탈퇴 사유를 알려주세요 (선택)\n\n사유를 고르지 않고 건너뛰어도 돼요.'}
                </p>

                <WithdrawForm/>
            </main>
        </div>
    );
}
