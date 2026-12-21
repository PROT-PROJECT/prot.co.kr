import BackButton from "@/components/app/BackButton";
import UserRoutineList from "@/components/user/UserRoutineList";
import UserTabBar from "@/components/user/UserTabBar";

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px]">
                <BackButton fallbackHref="/pt"/>
                <h1 className="relative left-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 작성 루틴</h1>
            </header>

            <main className="mt-[22px] px-[20px]">
                <UserRoutineList/>
            </main>

            <UserTabBar selectedTabKey="home"/>
        </div>
    );
}
