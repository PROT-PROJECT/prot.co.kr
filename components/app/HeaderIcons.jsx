import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import MessageIcon from "@/components/app/MessageIcon";

// 회원앱, 트레이너앱의 홈과 마이 머리줄 오른쪽 메시지(편지), 알림(종) 아이콘 (Figma 홈 머리줄). 네 화면이 같은 모양, 같은 크기, 같은 색이다
// messagesHref, notificationsHref: 대화 목록, 알림 주소
// MessageDot, NotificationDot: 읽지 않은 대화, 알림이 있을 때만 그리는 점 컴포넌트. 앱마다 받는 API 가 달라 부르는 곳이 넘긴다
// className: 화면마다 다른 머리줄 안 자리
export default function HeaderIcons({messagesHref, notificationsHref, MessageDot, NotificationDot, className = ''}) {
    return (
        <div className={`flex flex-none items-center gap-[8px] ${className}`}>
            <Link href={messagesHref} aria-label="메시지" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                <MessageIcon className="size-[24px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                <MessageDot className="top-[1px] left-[20px]"/>
            </Link>
            <Link href={notificationsHref} aria-label="알림" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt=""/>
                <NotificationDot className="top-[2px] left-[18px]"/>
            </Link>
        </div>
    );
}
