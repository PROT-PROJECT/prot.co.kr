import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import HomeMessageDot from "@/components/user/HomeMessageDot";
import HomeNotificationDot from "@/components/user/HomeNotificationDot";

// 회원앱 홈과 마이의 오른쪽 위 메시지(편지), 알림(종) 아이콘. 두 화면이 같은 모양, 같은 자리다
export default function UserHeaderIcons() {
    return (
        <div className="flex flex-none items-center gap-[8px]">
            <Link href="/messages" aria-label="메시지" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block size-[24px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                    <rect x="2.5" y="4.5" width="19" height="15" rx="3"/>
                    <path d="M3.5 7.5 12 13.5l8.5-6"/>
                </svg>
                <HomeMessageDot className="top-[1px] left-[20px]"/>
            </Link>
            <Link href="/notifications" aria-label="알림" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt=""/>
                <HomeNotificationDot className="top-[2px] left-[18px]"/>
            </Link>
        </div>
    );
}
