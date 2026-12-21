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
                    {'지금까지 PROT를 사용해주셔서 감사합니다.\n\n회원님이 느끼셨던 점을 공유해주시면 더욱 건강한 서비스를 제공할 수 있도록 하겠습니다.'}
                </p>

                <WithdrawForm/>
            </main>
        </div>
    );
}
