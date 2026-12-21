'use client';

import {useEffect, useState} from "react";
import Skeleton from "@/components/app/Skeleton";
import {captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/user/GrowthScreenParts";
import TitleNameplate from "@/components/user/TitleNameplate";
import useAuth from "@/hooks/useAuth";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import {WEEKLY_GOAL_DAYS} from "@/lib/util/constants";
import {formatDate, formatNumber, getNextXpTitleProgress} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const celebratedTitleStorageKey = (userId) => `growth_celebrated_title:${userId}`;

const beforeMilliseconds = 750;
const earnedMilliseconds = 1300;

const cardClassName = 'flex flex-col gap-[10px] rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[16px] pt-[12px] pb-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const getProgressLabel = (growth) => {
    if (growth.attendance_count === 0) return `첫 출석을 하면 ${FormatMemberTitle[MemberTitle.STARTER]}가 돼요`;
    if (growth.today_xp !== null) return `오늘 체크인 +${growth.today_xp} XP`;
    if (growth.streak_weeks > 0) return `주 ${WEEKLY_GOAL_DAYS}일씩 ${growth.streak_weeks}주 연속`;

    return `이번 주 출석 ${growth.this_week_attendance_count}일`;
};

const findXpTitleAt = (xpTitles, xp) => xpTitles.filter(xpTitle => xpTitle.threshold <= xp).at(-1)?.title ?? null;

const getGauge = (growth, phase) => {
    const newTitle = growth.xp_titles.find(xpTitle => xpTitle.title === growth.new_xp_title);

    if (phase === 'before') {
        const beforeXp = growth.xp - growth.today_xp;
        return {
            xpTitle: findXpTitleAt(growth.xp_titles, beforeXp),
            earnedTitleCount: growth.xp_titles.filter(xpTitle => xpTitle.threshold <= beforeXp).length,
            goalLabel: `${FormatMemberTitle[newTitle.title]}까지 ${formatNumber(newTitle.threshold - beforeXp)} XP 남음`,
            amountLabel: `${formatNumber(beforeXp)} / ${formatNumber(newTitle.threshold)} XP`,
            percent: beforeXp / newTitle.threshold * 100,
        };
    }

    if (phase === 'earned') {
        return {
            xpTitle: newTitle.title,
            earnedTitleCount: growth.earned_title_count,
            goalLabel: `새 칭호 ${FormatMemberTitle[newTitle.title]} 획득`,
            amountLabel: `${formatNumber(newTitle.threshold)} / ${formatNumber(newTitle.threshold)} XP`,
            percent: 100,
        };
    }

    const progress = getNextXpTitleProgress(growth);
    if (progress === null) {
        return {xpTitle: growth.xp_title, earnedTitleCount: growth.earned_title_count, goalLabel: '모든 칭호 획득', amountLabel: `${formatNumber(growth.xp)} XP`, percent: 100};
    }

    return {
        xpTitle: growth.xp_title,
        earnedTitleCount: growth.earned_title_count,
        goalLabel: `${FormatMemberTitle[growth.next_xp_title]}까지 ${formatNumber(progress.remainingXp)} XP 남음`,
        amountLabel: `${formatNumber(growth.xp)} / ${formatNumber(growth.next_xp_title_xp)} XP`,
        percent: progress.percent,
    };
};

const getStartPhase = (growth, userId) => {
    if (growth.new_xp_title === null || userId === undefined) return 'done';
    if (localStorage.getItem(celebratedTitleStorageKey(userId)) === `${formatDate(new Date())}:${growth.new_xp_title}`) return 'done';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';

    return 'before';
};

export default function HomeGrowthCard({className}) {
    const {data, isLoading, isError} = useGrowthQuery();
    const {user} = useAuth();
    const userId = user?.id;

    if (isError) return null;

    if (isLoading) return <HomeGrowthCardSkeleton className={className}/>;

    return <GrowthSummary key={`${userId}:${data.new_xp_title ?? 'none'}`} growth={data} userId={userId} className={className}/>;
}

function GrowthSummary({growth, userId, className}) {
    const [startPhase] = useState(() => getStartPhase(growth, userId));
    const [phase, setPhase] = useState(startPhase);

    useEffect(() => {
        if (growth.new_xp_title === null || userId === undefined) return;

        localStorage.setItem(celebratedTitleStorageKey(userId), `${formatDate(new Date())}:${growth.new_xp_title}`);
        if (startPhase !== 'before') return;

        const earnedTimer = setTimeout(() => setPhase('earned'), beforeMilliseconds);
        const doneTimer = setTimeout(() => setPhase('done'), beforeMilliseconds + earnedMilliseconds);

        return () => {
            clearTimeout(earnedTimer);
            clearTimeout(doneTimer);
        };
    }, [growth.new_xp_title, startPhase, userId]);

    const gauge = getGauge(growth, phase);

    return (
        <section aria-label="출석과 칭호" className={`${cardClassName} ${className}`}>
            <div key={phase === 'done' ? 'done' : 'celebration'} className={`flex flex-col gap-[10px] ${phase === 'done' && startPhase === 'before' ? 'animate-[tab-transition-in_0.18s_cubic-bezier(0,0,0.58,1)]' : ''}`}>
                <div className="flex h-[40px] items-center justify-between gap-[12px]">
                    <div className="flex min-w-0 flex-col gap-[2px]">
                        <p className={`font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[19px] ${primaryTextClassName}`}>누적 출석 {formatNumber(growth.attendance_count)}일</p>
                        <p className={`font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[15px] ${secondaryTextClassName}`}>{getProgressLabel(growth)}</p>
                    </div>
                    {gauge.xpTitle === null
                        ? <span className={`flex-none font-normal whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{`${gauge.earnedTitleCount}/${growth.title_count}개`}</span>
                        : <TitleNameplate title={gauge.xpTitle}/>}
                </div>
                <div className="flex flex-col gap-[7px]">
                    <div className={`flex items-center justify-between gap-[12px] whitespace-nowrap ${captionClassName}`}>
                        <span className={`font-semibold ${primaryTextClassName}`}>{gauge.goalLabel}</span>
                        <span className={`font-normal ${secondaryTextClassName}`}>{gauge.amountLabel}</span>
                    </div>
                    <div className="h-[5px] overflow-hidden rounded-[2.5px] bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]">
                        <div className="h-full rounded-[2.5px] bg-[var(--prot-color-brand-primary)] transition-[width] duration-[350ms] ease-[cubic-bezier(0,0,0.58,1)] motion-reduce:transition-none" style={{width: `${gauge.percent}%`}}/>
                    </div>
                </div>
            </div>
        </section>
    );
}

function HomeGrowthCardSkeleton({className}) {
    return (
        <section aria-busy="true" className={`${cardClassName} ${className}`}>
            <div className="flex h-[40px] items-center justify-between gap-[12px]">
                <div className="flex flex-col gap-[6px]">
                    <Skeleton className="h-[16px] w-[96px] rounded-[4px]"/>
                    <Skeleton className="h-[12px] w-[88px] rounded-[4px]"/>
                </div>
                <Skeleton className="h-[38px] w-[132px] rounded-[8px]"/>
            </div>
            <div className="flex flex-col gap-[7px]">
                <Skeleton className="my-[3px] h-[12px] w-[140px] rounded-[4px]"/>
                <Skeleton className="h-[5px] w-full rounded-[2.5px]"/>
            </div>
        </section>
    );
}
