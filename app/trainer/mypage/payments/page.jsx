import BackButton from "@/components/app/BackButton";
import TrainerPayments from "@/components/trainer/TrainerPayments";

// 결제 내역 (Figma '결제 내역 / 개별 PT'). 마이의 결제 내역 행에서 온다
export default function Page() {
    return (
        <div className="pb-[24px]">
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-0 left-0 text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">결제 내역</h1>
            </header>

            <main className="mt-[24px] px-[20px]">
                <TrainerPayments/>
            </main>
        </div>
    );
}
