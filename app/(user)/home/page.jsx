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

const shortcuts = [
    {key: 'checkin', title: '체크인', description: '출석 기록', href: '/check-in', icon: '/images/user-home/icon_checkin.svg', paddingClassName: 'pl-[7.16px]'},
    {key: 'pt', title: 'PT', description: '수업 일지', href: '/pt', icon: '/images/user-home/icon_calendar.svg', paddingClassName: 'pl-[13.66px]'},
];

const shortcutClassName = 'flex h-[60px] cursor-pointer items-center gap-[var(--prot-shared-itemspacing-8,8px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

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

function HomeContent({serverMe = null, serverNotices = null, serverTodayWorkout = null}) {
    return (
        <div className="pb-[120px]">
            <header className="flex items-start justify-between pt-[12px] pr-[18.81px] pl-[19px]">
                <div className="mt-[1px] flex items-center gap-[4px]">
                    <Img src="/images/user-home/logo_prot.svg" width={24} height={24} alt=""/>
                    <span className="font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                </div>
                <div className="flex items-center gap-[8px]">
                    <Link href="/messages" aria-label="메시지" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <MessageIcon className="size-[24px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                        <HomeMessageDot className="top-[1px] left-[20px]"/>
                    </Link>
                    <Link href="/notifications" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                        <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt="알림"/>
                        <HomeNotificationDot className="top-[2px] left-[18px]"/>
                    </Link>
                </div>
            </header>

            <main className="pr-[21px] pl-[19px]">
                <HomeWorkoutCard className="mt-[18px]" serverTodayWorkout={serverTodayWorkout} serverMe={serverMe}/>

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
                        <Link href={`/news?type=${NoticeType.NOTICE}`} className="relative text-right font-medium whitespace-nowrap before:absolute before:-inset-x-[4px] before:-top-[12px] before:-bottom-[5px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">전체보기</Link>
                    </div>
                    <HomeNotices serverNotices={serverNotices}/>
                </section>
            </main>

            <UserTabBar selectedTabKey="home"/>

            <AttendanceAdModal/>
        </div>
    );
}
