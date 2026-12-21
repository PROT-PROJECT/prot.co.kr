import BackButton from "@/components/app/BackButton";
import TrainerSatisfactionSummary from "@/components/trainer/TrainerSatisfactionSummary";

export default function Page() {
    return (
        <div className="-mt-[env(safe-area-inset-top)] -mb-[env(safe-area-inset-bottom)] min-h-screen pt-[env(safe-area-inset-top)] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-secondary)]">
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute inset-x-0 top-[12.15px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 만족도</h1>
            </header>

            <main>
                <TrainerSatisfactionSummary/>
            </main>
        </div>
    );
}
