import BackButton from "@/components/app/BackButton";
import TrainerActionBar from "@/components/user/TrainerActionBar";
import UserTrainerProfile from "@/components/user/UserTrainerProfile";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[175.86px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref="/trainers"/>
                <h1 className="relative -top-[0.67px] -left-[1px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">프로필</h1>
            </header>

            <main className="px-[20px]">
                <UserTrainerProfile trainerId={params.id}/>
            </main>

            <TrainerActionBar trainerId={params.id}/>
        </div>
    );
}
