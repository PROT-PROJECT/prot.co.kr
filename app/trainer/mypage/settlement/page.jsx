import BackButton from "@/components/app/BackButton";
import TrainerSettlement from "@/components/trainer/TrainerSettlement";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        <div className="pb-[24px]">
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className={`pointer-events-none absolute top-[12.14px] right-0 left-[3.74px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>이번달 PT 현황</h1>
            </header>

            <main className="mr-[20px] ml-[20.01px]">
                <TrainerSettlement/>
            </main>
        </div>
    );
}
