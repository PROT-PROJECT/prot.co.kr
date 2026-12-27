import BackButton from "@/components/app/BackButton";
import MembershipPauseForm from "@/components/user/MembershipPauseForm";
import UserTabBar from "@/components/user/UserTabBar";

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref="/mypage" className="mt-[1.67px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">휴회</h1>
            </header>

            <MembershipPauseForm/>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
