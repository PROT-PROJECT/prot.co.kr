'use client';

import {useState} from "react";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import GrowthGuideModal from "@/components/user/GrowthGuideModal";
import {
    GrowthScreenHeader,
    captionClassName,
    growthBottomBarClassName,
    growthBottomButtonClassName,
    growthCardClassName,
    growthScreenClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/user/GrowthScreenParts";
import TitleNameplate from "@/components/user/TitleNameplate";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import {WEEKLY_GOAL_DAYS} from "@/lib/util/constants";
import {formatNumber, getNextXpTitleProgress} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const cardTitleClassName = 'text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)]';


const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const mainClassName = 'px-[20px] pb-[calc(96px+env(safe-area-inset-bottom))]';

export default function GrowthOverview() {
    const {data: growth, isLoading, isError} = useGrowthQuery();
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    return (
        <div className={growthScreenClassName}>
            <GrowthScreenHeader
                title="나의 성장"
                titleClassName="font-bold text-[19px] leading-[23px] text-[#201d1c] dark:text-[color:var(--prot-dark-text-primary)]"
                fallbackHref="/mypage"
                paddingTopClassName="pt-[10px]"
                action={(
                    <button type="button" aria-label="경험치와 칭호 안내" onClick={() => setIsGuideOpen(true)} disabled={growth === undefined} className="relative block size-[22px] cursor-pointer touch-target disabled:cursor-default">
                        <ThemeImg src="/images/user-growth/icon_info.svg" darkSrc="/images/user-growth/icon_info_dark.svg" width={22} height={22} alt=""/>
                    </button>
                )}
            />

            {isError ? null : isLoading ? <GrowthOverviewSkeleton/> : (
                <>
                    <main className={mainClassName}>
                        <RepresentativeTitleBanner growth={growth}/>
                        <XpCard growth={growth}/>
                        <AttendanceCard growth={growth}/>
                    </main>
                    <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                        <Link href="/mypage/growth/titles" className={`rounded-[16px] ${growthBottomButtonClassName}`}>
                            {`칭호 보관함 보기 ${growth.earned_title_count} / ${growth.title_count}개`}
                        </Link>
                    </div>
                    <GrowthGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} xpTitles={growth.xp_titles}/>
                </>
            )}
        </div>
    );
}

function RepresentativeTitleBanner({growth}) {
    return (
        <section className="mt-[24px] flex h-[168px] flex-col items-center justify-center gap-[10px] rounded-[20px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <h2 className={`font-semibold whitespace-nowrap text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>대표 칭호</h2>
            {growth.representative_title === null ? (
                <p className={`text-center font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`첫 출석을 하면 ${FormatMemberTitle[MemberTitle.STARTER]}가 돼요`}</p>
            ) : (
                <>
                    <TitleNameplate title={growth.representative_title} size="large"/>
                    <p className={`w-full text-center font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatNumber(growth.representative_title_user_count)}명의 회원만이 얻었어요.</p>
                </>
            )}
        </section>
    );
}

const formatWeeklyGoal = (thisWeekAttendanceCount) => {
    const countLabel = `이번 주 ${thisWeekAttendanceCount}/${WEEKLY_GOAL_DAYS}일`;
    if (thisWeekAttendanceCount >= WEEKLY_GOAL_DAYS) return `${countLabel}, 목표를 달성했어요.`;

    return `${countLabel}, ${WEEKLY_GOAL_DAYS - thisWeekAttendanceCount}일 더 출석하면 목표 달성이에요.`;
};

function XpCard({growth}) {
    const progress = getNextXpTitleProgress(growth);

    return (
        <section className={`mt-[14px] min-h-[118px] rounded-[18px] px-[16px] pt-[12px] pb-[23px] ${growthCardClassName}`}>
            <div className="flex items-start justify-between gap-[12px]">
                <h2 className={`mt-[4px] font-semibold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>누적 경험치</h2>
                <p className={`text-right font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`}>{formatNumber(growth.xp)} XP</p>
            </div>
            <div className="mt-[13px] h-[6px] overflow-hidden rounded-[3px] bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]">
                <div className="h-full rounded-[3px] bg-[var(--prot-color-brand-primary)]" style={{width: `${progress === null ? 100 : progress.percent}%`}}/>
            </div>
            <div className={`mt-[14px] flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[2px] whitespace-nowrap ${bodySmallClassName}`}>
                <span className={`font-semibold ${primaryTextClassName}`}>
                    {growth.xp_title === null ? '칭호 획득 전' : `현재 칭호 ${FormatMemberTitle[growth.xp_title]}`}
                </span>
                <span className={`font-medium ${secondaryTextClassName}`}>
                    {progress === null ? '모든 칭호를 얻었어요.' : `${FormatMemberTitle[growth.next_xp_title]}까지 ${formatNumber(progress.remainingXp)} XP 남았어요.`}
                </span>
            </div>
        </section>
    );
}

function AttendanceCard({growth}) {
    return (
        <section className={`relative mt-[13px] min-h-[116px] rounded-[18px] pb-[23px] ${growthCardClassName}`}>
            <div className="grid grid-cols-2 pt-[13px]">
                <div className="flex min-w-0 flex-col gap-[4px] pl-[16px]">
                    <h2 className={`font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>누적 출석</h2>
                    <p className={`font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`}>{formatNumber(growth.attendance_count)}회</p>
                </div>
                <div className="flex min-w-0 flex-col gap-[4px] pl-[20px]">
                    <h2 className={`font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>이번 회차</h2>
                    <p className={`font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`}>{growth.streak_weeks}주 연속</p>
                </div>
            </div>
            <span aria-hidden="true" className="absolute top-[15px] left-1/2 h-[52px] w-px -translate-x-1/2 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <hr className="mx-[16px] mt-[10px] h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <p className={`mx-[16px] mt-[9px] font-medium break-keep ${captionClassName} ${secondaryTextClassName}`}>
                {formatWeeklyGoal(growth.this_week_attendance_count)}
            </p>
        </section>
    );
}

function GrowthOverviewSkeleton() {
    return (
        <main aria-busy="true" className={mainClassName}>
            <Skeleton className="mt-[24px] h-[168px] w-full rounded-[20px]"/>
            <Skeleton className="mt-[14px] h-[118px] w-full rounded-[18px]"/>
            <Skeleton className="mt-[13px] h-[116px] w-full rounded-[18px]"/>
        </main>
    );
}
