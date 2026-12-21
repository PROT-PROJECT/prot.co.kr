import BackButton from "@/components/app/BackButton";
import UserBlockList from "@/components/user/UserBlockList";

export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.87px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">채팅 설정</h1>
            </header>

            <main className="px-[20px]">
                <UserBlockList/>
            </main>
        </div>
    );
}
