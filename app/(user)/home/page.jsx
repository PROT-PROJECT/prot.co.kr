import Link from "next/link";
import {cookies} from "next/headers";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import MessageIcon from "@/components/app/MessageIcon";
import UserTabBar from "@/components/user/UserTabBar";
import AttendanceAdModal from "@/components/user/AttendanceAdModal";
import HomeNotices, {homeNoticeParams} from "@/components/user/HomeNotices";
import HomeMessageDot from "@/components/user/HomeMessageDot";
import HomeNotificationDot from "@/components/user/HomeNotificationDot";
import HomeGrowthCard from "@/components/user/HomeGrowthCard";
import HomeWorkoutCard from "@/components/user/HomeWorkoutCard";
import HydratedOnly from "@/components/app/HydratedOnly";
import {NoticeType} from "@/enums/types";
import {fetchWithToken} from "@/lib/util/fetchApi";

// 회원앱 홈. Figma 수정본 홈_회원(1:5768), 다크 홈_회원(31:22660) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47, x -1) 기준이다. 본문 컨테이너가 x -1 에 있어서 본문 좌우 여백이 19px, 21px 이다
// 수정본은 인사말 줄이 없어지고 센터명이 운동 카드 안으로 들어갔다. 운동 카드 아래에 출석과 칭호 홈 요약(1030:3715, HomeGrowthCard, GET /api/growth)이 생겼다
// 세로 간격은 수정본대로 운동 카드, 출석과 칭호 요약 20px, 바로가기 16px, 공지사항 제목 19.415px 이다
// 공지사항 2행은 HomeNotices(GET /api/notices), 메시지 아이콘 점은 HomeMessageDot(GET /api/conversations/unread-count), 종 아이콘 점은 HomeNotificationDot(GET /api/notifications/summary)이 그린다 (03 화면별 API)
// 운동 카드는 HomeWorkoutCard(GET /api/workouts/today, 센터명은 내 정보)가 오늘 운동 상태로 그리고, 운동 중이면 운동 타이머 카드(운동 시간, 일시정지, 운동 종료)로 바꾼다 (정해야할것 03-C, 09-G)
// 처음 로그인해 홈에 오면 출석 광고 배너(1085:7516)를 한 번 띄운다 (AttendanceAdModal)
// 이동: 체크인(1:5858), PT(마이피티 1:6119), 메시지(대화 목록 1:6499), 알림(1:6366), 운동 시작(운동 시작 모달 1:7406). 경로는 퍼블리싱 결정.md 의 화면과 경로 표를 따른다
// 공지사항 전체보기는 Figma 연결이 없어 소식의 공지사항 탭(/news?type=NOTICE)으로 보낸다 (사용자 지시 11-23)
// 운동 카드(센터명 포함)와 공지사항은 서버에서 받아 그린다(SSR, 사용자 지시 11-24). 메시지, 알림 아이콘의 점은 브라우저에서 받는다
const shortcuts = [
    // Figma 에서 두 카드의 안쪽 시작 위치가 다르다 (테두리 포함 8.16px, 14.66px)
    {key: 'checkin', title: '체크인', description: '출석 기록', href: '/check-in', icon: '/images/user-home/icon_checkin.svg', paddingClassName: 'pl-[7.16px]'},
    {key: 'pt', title: 'PT', description: '수업 일지', href: '/pt', icon: '/images/user-home/icon_calendar.svg', paddingClassName: 'pl-[13.66px]'},
];

const shortcutClassName = 'flex h-[60px] cursor-pointer items-center gap-[var(--prot-shared-itemspacing-8,8px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

/*
 * 서버에서 미리 받는 값 (SSR). 내 정보, 공지사항 2행, 오늘 운동을 한 번에 받는다
 * 내 정보로 지금 센터가 있는지 확인되면 이 값으로 서버에서 홈을 그린다 (CenterGuard 가 홈은 하이드레이션 전에도 그린다)
 * 확인되지 않으면(로그인 만료, 받지 못함, 센터 없음) null 이다. 홈은 예전처럼 하이드레이션 뒤 CenterGuard 의 확인을 거쳐 그리고 값은 브라우저에서 받는다 (HydratedOnly)
 * 공지사항이나 오늘 운동만 받지 못하면 그 값만 null 이라 그 카드만 브라우저에서 받는다
 * 공지사항과 오늘 운동은 받은 시각(fetchedAt)과 같이 넘긴다. 쿼리 캐시에 넣을 때 받은 때로 쓴다 (useServerQueryData)
 */
const getServerHome = async () => {
    const cookieStore = await cookies();
    const [meResponse, noticesResponse, todayWorkoutResponse] = await Promise.all([
        fetchWithToken('/api/users/me', cookieStore),
        fetchWithToken('/api/notices', cookieStore, homeNoticeParams),
        fetchWithToken('/api/workouts/today', cookieStore),
    ]);
    const fetchedAt = Date.now();

    if (meResponse === null || meResponse.data.center_id === null) return null;

    const me = meResponse.data;

    return {
        // 홈이 그리는 내 정보(운동 카드의 지금 센터)만 넘긴다. 연락처 같은 나머지 값은 HTML 에 싣지 않는다
        serverMe: {center: {id: me.center.id, name: me.center.name}},
        serverNotices: noticesResponse === null ? null : {data: noticesResponse, fetchedAt},
        serverTodayWorkout: todayWorkoutResponse === null ? null : {data: todayWorkoutResponse.data, fetchedAt},
    };
};

export default async function Page() {
    const serverHome = await getServerHome();

    if (serverHome === null) return <HydratedOnly><HomeContent/></HydratedOnly>;

    return <HomeContent {...serverHome}/>;
}

// 홈 화면. serverMe, serverNotices, serverTodayWorkout: 서버에서 미리 받은 값 (getServerHome). 받지 못했으면 null 이라 브라우저에서 받는다
function HomeContent({serverMe = null, serverNotices = null, serverTodayWorkout = null}) {
    return (
        // Figma 본문 영역은 아래 98px 까지지만 탭바 뒤 띠가 120px 이라, 낮은 화면에서 끝까지 스크롤하면 마지막 공지가 띠에 가린다. 띠 높이만큼 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[120px]">
            <header className="flex items-start justify-between pt-[12px] pr-[18.81px] pl-[19px]">
                <div className="mt-[1px] flex items-center gap-[4px]">
                    <Img src="/images/user-home/logo_prot.svg" width={24} height={24} alt=""/>
                    <span className="font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                </div>
                <div className="flex items-center gap-[8px]">
                    {/* Figma 메시지 아이콘은 봉투(1:5803)지만 사용자 지시(12-11)로 마이와 같은 말풍선(MessageIcon)을 옆 종 아이콘과 같은 24px, 같은 색(라이트 #131313, 다크 #f5f5f5)으로 그린다 */}
                    {/* Figma 빨간 점(1:5804)은 따로 있는 레이어라 읽지 않은 대화가 있을 때만 그린다 (정해야할것 연동-27) */}
                    <Link href="/messages" aria-label="메시지" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <MessageIcon className="size-[24px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                        {/* 점은 Figma 봉투 점 자리(아이콘 틀 기준 위 1px, 왼쪽 20px)에 두어 마이처럼 말풍선 오른쪽 위 모서리 바깥에 걸친다 */}
                        <HomeMessageDot className="top-[1px] left-[20px]"/>
                    </Link>
                    <Link href="/notifications" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                        <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt="알림"/>
                        <HomeNotificationDot className="top-[2px] left-[18px]"/>
                    </Link>
                </div>
            </header>

            <main className="pr-[21px] pl-[19px]">
                {/* 운동 카드. 오늘 운동 상태로 그리고, 운동 중이면 운동 타이머 카드로 바뀐다. Figma 카드는 머리줄 아래 18px 에 있다 */}
                <HomeWorkoutCard className="mt-[18px]" serverTodayWorkout={serverTodayWorkout} serverMe={serverMe}/>

                {/* 출석과 칭호 요약. 누적 출석, 출석 진행, XP 칭호 명패와 다음 칭호 게이지다 */}
                <HomeGrowthCard className="mt-[20px]"/>

                <nav className="mt-[16px] grid grid-cols-2 gap-x-[10px] gap-y-[8px]">
                    {shortcuts.map(shortcut => {
                        const content = (
                            <>
                                <span className="flex size-[34px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-brand-primary-alpha-4)] p-[7px] dark:bg-[var(--prot-dark-brand-tint)]">
                                    <Img src={shortcut.icon} width={20} height={20} alt=""/>
                                </span>
                                <span className="flex min-w-0 flex-col gap-[var(--prot-shared-itemspacing-3,3px)]">
                                    <span className="font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{shortcut.title}</span>
                                    <span className="font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{shortcut.description}</span>
                                </span>
                            </>
                        );

                        return <Link key={shortcut.key} href={shortcut.href} className={`${shortcutClassName} ${shortcut.paddingClassName}`}>{content}</Link>;
                    })}
                </nav>

                <section className="mt-[19.415px]">
                    <div className="flex items-center justify-between pr-[10.34px] pl-[10px]">
                        <h2 className="font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">공지사항</h2>
                        {/* Figma 에 연결이 없어 소식의 공지사항 탭으로 보낸다 (사용자 지시 11-23) */}
                        <Link href={`/news?type=${NoticeType.NOTICE}`} className="relative text-right font-medium whitespace-nowrap before:absolute before:-inset-x-[4px] before:-top-[12px] before:-bottom-[5px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">전체보기</Link>
                    </div>
                    {/* PROT / List / Core (Kind=Notice). 누르면 그 공지 상세로 간다 (HomeNotices) */}
                    <HomeNotices serverNotices={serverNotices}/>
                </section>
            </main>

            <UserTabBar selectedTabKey="home"/>

            {/* 처음 로그인했을 때 한 번 띄우는 출석 광고 배너 (Figma 수정본 1085:7516) */}
            <AttendanceAdModal/>
        </div>
    );
}
