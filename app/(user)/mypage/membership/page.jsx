import BackButton from "@/components/app/BackButton";
import UserTabBar from "@/components/user/UserTabBar";
import MembershipInfo from "@/components/user/MembershipInfo";

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref="/mypage" className="mt-[1.67px]"/>
                <h1 className="relative -left-[0.5px] font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원권 정보</h1>
            </header>

            <MembershipInfo/>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
