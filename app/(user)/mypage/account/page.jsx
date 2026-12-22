import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import LogoutMenuButton from "@/components/app/LogoutMenuButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import UserTabBar from "@/components/user/UserTabBar";
import {WITHDRAW_PATH} from "@/lib/util/constants";

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref="/mypage" className="mt-[1.67px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">계정 관리</h1>
            </header>

            <main className="mt-[16px] flex flex-col gap-[8px] px-[20px]">
                <LogoutMenuButton/>
                <Link href={WITHDRAW_PATH} className={menuRowClassName}>
                    <MenuRowContent label="회원 탈퇴"/>
                </Link>
            </main>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
