import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import MessageIcon from "@/components/app/MessageIcon";

export default function MypageHeaderIcons({messagesHref, notificationsHref, MessageDot, NotificationDot}) {
    return (
        <div className="mt-[5px] flex flex-none items-center gap-[8px]">
            <Link href={messagesHref} aria-label="메시지" className="relative block size-[22px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[18px] before:-right-[4px]">
                <MessageIcon className="size-[22px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-secondary)]"/>
                <MessageDot className="top-px left-[18px]"/>
            </Link>
            <Link href={notificationsHref} aria-label="알림" className="relative block size-[22px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[4px] before:-right-[18px]">
                <ThemeImg className="absolute top-[0.917px] left-[1.833px]" src="/images/app-mypage/icon_bell_body.svg" darkSrc="/images/app-mypage/icon_bell_body_dark.svg" width={18.3335} height={14.6667} alt=""/>
                <ThemeImg className="absolute top-[18.333px] left-[8.25px]" src="/images/app-mypage/icon_bell_clapper.svg" darkSrc="/images/app-mypage/icon_bell_clapper_dark.svg" width={5.5} height={3.66667} alt=""/>
                <NotificationDot className="top-[2px] left-[17px]"/>
            </Link>
        </div>
    );
}
