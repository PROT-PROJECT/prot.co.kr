import {Fragment} from "react";
import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import LogoutMenuButton from "@/components/app/LogoutMenuButton";
import MypageHeaderIcons from "@/components/app/MypageHeaderIcons";
import SupportMenuButton from "@/components/app/SupportMenuButton";
import ThemeModeMenuButton from "@/components/app/ThemeModeMenuButton";
import HomeNotificationDot from "@/components/user/HomeNotificationDot";
import GrowthShortcutCard from "@/components/user/GrowthShortcutCard";
import HomeMessageDot from "@/components/user/HomeMessageDot";
import MypageProfileCard from "@/components/user/MypageProfileCard";
import MypageRewardMenus from "@/components/user/MypageRewardMenus";
import UserTabBar from "@/components/user/UserTabBar";
import {USER_POLICY_PATH, WITHDRAW_PATH} from "@/lib/util/constants";

const menus = [
    {key: 'membership', label: '회원권 정보', href: '/mypage/membership'},
    {key: 'chat', label: '채팅 설정', href: '/mypage/chat-settings'},
    {key: 'notification', label: '알림 설정', href: '/mypage/notification-settings'},
    {key: 'inquiry', label: '문의/건의하기', href: '/mypage/inquiry'},
];

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="flex items-start justify-between px-[20px] pt-[9px]">
                <h1 className={`font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>마이</h1>
                <MypageHeaderIcons messagesHref="/messages" notificationsHref="/notifications" MessageDot={HomeMessageDot} NotificationDot={HomeNotificationDot}/>
            </header>

            <main className="px-[20px]">
                <MypageProfileCard/>
                <GrowthShortcutCard className="mt-[16px]"/>

                <nav className="mt-[16px] flex flex-col gap-[8px]">
                    {menus.map(menu => (
                        <Fragment key={menu.key}>
                            <Link href={menu.href} className={menuRowClassName}>
                                <MenuRowContent label={menu.label}/>
                            </Link>
                            {menu.key === 'membership' && <MypageRewardMenus/>}
                            {menu.key === 'notification' && <ThemeModeMenuButton/>}
                        </Fragment>
                    ))}
                    <SupportMenuButton/>
                    <Link href={USER_POLICY_PATH} className={menuRowClassName}>
                        <MenuRowContent label="약관 및 정책"/>
                    </Link>
                    <LogoutMenuButton/>
                    <Link href={WITHDRAW_PATH} className="relative flex w-full cursor-pointer items-center px-[8px] py-[4px] before:absolute before:inset-x-0 before:-top-[4px] before:-bottom-[12px]">
                        <span className={`min-w-0 flex-1 font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>회원 탈퇴</span>
                    </Link>
                </nav>
            </main>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
