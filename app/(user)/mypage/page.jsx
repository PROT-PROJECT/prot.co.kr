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

// 회원앱 마이. Figma 마이_회원(1:5194), 다크 마이_회원(31:25733) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 이동: 회원권정보_회원(1:5260), 채팅설정_회원(1:5351), 알림설정_회원(1:5308), 문의/건의(1:5379), 회원탈퇴(1:5627), 메시지(대화 목록 1:6499). 경로는 퍼블리싱 결정.md 의 화면과 경로 표를 따른다
// 닉네임, 센터, 숫자 칸 카드는 MypageProfileCard(저장된 내 정보(useAuth 의 user), GET /api/mypage, /api/memberships/current, 대표 칭호와 주 단위 연속은 GET /api/growth), 로그아웃은 LogoutMenuButton(POST /api/logout)이 그린다
// Figma 수정본(1005:7382)은 프로필 카드 아래 16px 에 나의 성장 바로가기(GrowthShortcutCard, 누르면 나의 성장)를 두고 그 아래 16px 에 메뉴를 둔다
// 알림 아이콘은 Figma 연결이 없지만 사용자 지시(11-25)로 홈의 알림 아이콘과 같이 알림(1:6366)으로 보내고, 읽지 않은 알림이 있으면 점을 그린다 (HomeNotificationDot, 퍼블리싱 결정.md 마이)
// 메시지 아이콘은 Figma 마이에 없지만 고객 요청(12-11)으로 홈 머리줄처럼 알림 아이콘 왼쪽에 두고 대화 목록으로 보낸다. 읽지 않은 대화가 있으면 홈과 같이 점을 그린다 (HomeMessageDot)
// 두 아이콘은 트레이너앱 마이와 같이 쓰는 MypageHeaderIcons 가 그린다
// 닉네임 옆 연필은 Figma 연결이 없지만 사용자 지시(11-21)로 닉네임 수정 모달(1:5685)을 띄운다 (MypageProfileCard, 정해야할것 정책-2)
// 센터 줄(센터명과 아래 화살표)은 Figma 연결이 없지만 사용자 지시(11-25)로 헬스장변경 시트(1:5503)를 띄워 지금 센터를 바꾼다 (MypageProfileCard, MypageGymChangeSheet, 퍼블리싱 결정.md 마이)
//   시트의 [다른 헬스장 찾기] 는 가입 흐름의 센터 선택(1:4053), 길찾기(1:3831)와 같은 화면(/mypage/center)으로 가서 처음 가는 헬스장으로도 바꾼다
// 화면 모드 행은 Figma 에 없지만 사용자 지시(12-01)로 알림 설정 아래에 두고, 누르면 모드를 고르는 시트를 띄운다 (ThemeModeMenuButton)
// 고객센터 행은 Figma 에 없지만 트레이너앱 마이와 같이 로그아웃 위에 두고, 전화 문의 시트를 띄운다 (사용자 지시 12-14, SupportMenuButton. 카카오톡 문의는 12-15 에 주석처리). 문의/건의하기는 센터 대표에게 가는 문의다
// 약관 및 정책 행도 Figma 에 없다. 가입한 뒤에 약관과 개인정보 처리방침을 다시 볼 곳이 없어 트레이너앱 마이와 같이 고객센터 아래에 둔다 (사용자 지시 12-14, /policy)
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
        // Figma 본문 영역은 아래 98px 까지지만 탭바 뒤 띠가 120px 이라 띠 높이만큼 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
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
