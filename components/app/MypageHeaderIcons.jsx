import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import MessageIcon from "@/components/app/MessageIcon";

// 회원앱, 트레이너앱 마이 머리줄 오른쪽의 메시지, 알림 아이콘
// 회원앱 마이(1:5194)는 Figma 의 알림 아이콘 왼쪽에 메시지 아이콘을 더했고(고객 요청 12-11), 트레이너앱 마이(1:8441)는 Figma 에 없지만 사용자 지시(12-11)로 같은 모양을 둔다
// messagesHref, notificationsHref: 대화 목록, 알림 주소
// MessageDot, NotificationDot: 읽지 않은 대화, 알림이 있을 때만 그리는 점 컴포넌트. 앱마다 받는 API 가 달라 부르는 곳이 넘기고, 자리는 className 으로 준다
export default function MypageHeaderIcons({messagesHref, notificationsHref, MessageDot, NotificationDot}) {
    return (
        // 두 아이콘 사이는 홈 머리줄과 같은 8px 다. 누르는 영역은 사이 8px 를 반씩 나누고 바깥쪽으로 넓혀 가로세로 44px 로 둔다
        <div className="mt-[5px] flex flex-none items-center gap-[8px]">
            {/* 말풍선은 종 아이콘과 같은 22px, 같은 색(라이트 text primary #131313, 다크 text secondary #b8b8b8)으로 그린다 */}
            {/* 점은 홈 메시지 아이콘의 점처럼 말풍선 오른쪽 위 모서리 바깥에 걸치게 두고, 홈처럼 종 아이콘의 점보다 1px 위에 둔다 */}
            <Link href={messagesHref} aria-label="메시지" className="relative block size-[22px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[18px] before:-right-[4px]">
                <MessageIcon className="size-[22px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-secondary)]"/>
                <MessageDot className="top-px left-[18px]"/>
            </Link>
            {/* Figma 알림 아이콘은 종 몸통과 추 두 조각이다. Figma 마이에는 점이 없어 홈 종 아이콘의 점과 같이 종 꼭대기 오른쪽에 둔다 */}
            <Link href={notificationsHref} aria-label="알림" className="relative block size-[22px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[4px] before:-right-[18px]">
                <ThemeImg className="absolute top-[0.917px] left-[1.833px]" src="/images/app-mypage/icon_bell_body.svg" darkSrc="/images/app-mypage/icon_bell_body_dark.svg" width={18.3335} height={14.6667} alt=""/>
                <ThemeImg className="absolute top-[18.333px] left-[8.25px]" src="/images/app-mypage/icon_bell_clapper.svg" darkSrc="/images/app-mypage/icon_bell_clapper_dark.svg" width={5.5} height={3.66667} alt=""/>
                <NotificationDot className="top-[2px] left-[17px]"/>
            </Link>
        </div>
    );
}
