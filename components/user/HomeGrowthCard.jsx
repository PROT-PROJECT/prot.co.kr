'use client';

import {useEffect, useState} from "react";
import Skeleton from "@/components/app/Skeleton";
import {captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/user/GrowthScreenParts";
import TitleNameplate from "@/components/user/TitleNameplate";
import useAuth from "@/hooks/useAuth";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import {formatDate, formatNumber, formatRemainingCheckIns, getNextXpTitleProgress} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const celebratedTitleStorageKey = (userId) => `growth_celebrated_title:${userId}`;

const beforeMilliseconds = 750;
const earnedMilliseconds = 1300;

const cardClassName = 'flex flex-col gap-[10px] rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[16px] pt-[12px] pb-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 홈 출석과 칭호 요약. Figma 출석과 칭호 · 홈 요약(1030:3715)과 첫 헬린이 탈출 전(1030:4067)
// 10일 단위 출석 목표('70일 출석까지 2일')는 누적 출석 일수로 화면에서 센다

// 서버 MemberGrowth::CHECK_IN_XP. 칭호까지 일수는 경험치로 센다 (출석 일수는 지점별이고 경험치와 칭호는 계정 단위라 섞지 않는다)
const CHECK_IN_XP = 10;

const formatTitleCount = (growth, earnedTitleCount) => `${earnedTitleCount} / ${growth.title_count}개 획득`;

// 헬린이 탈출(goal_title 이 헬스 초보자) 전의 둘째 줄, 게이지 글자
const getEscapeLabels = (xpTitles, xp, noviceThreshold) => {
    const nextTitle = xpTitles.find(xpTitle => xpTitle.threshold > xp).title;
    const totalCheckIns = noviceThreshold / CHECK_IN_XP;
    const remainingCheckIns = Math.ceil((noviceThreshold - xp) / CHECK_IN_XP);

    return {
        statusLabel: `다음 칭호 · ${FormatMemberTitle[nextTitle]}`,
        goalLabel: formatRemainingCheckIns(MemberTitle.NOVICE, remainingCheckIns),
        amountLabel: `${totalCheckIns - remainingCheckIns} / ${totalCheckIns}일`,
    };
};

const findXpTitleAt = (xpTitles, xp) => xpTitles.filter(xpTitle => xpTitle.threshold <= xp).at(-1)?.title ?? null;

const formatNextMilestone = (count) => {
    const milestone = (Math.floor(count / 10) + 1) * 10;

    return `${formatNumber(milestone)}일 출석까지 ${milestone - count}일 남았어요`;
};

const getGauge = (growth, phase) => {
    const newTitle = growth.xp_titles.find(xpTitle => xpTitle.title === growth.new_xp_title);
    const novice = growth.xp_titles.find(xpTitle => xpTitle.title === MemberTitle.NOVICE);

    if (phase === 'before') {
        const beforeXp = growth.xp - growth.today_xp;
        const earnedTitleCount = growth.xp_titles.filter(xpTitle => xpTitle.threshold <= beforeXp).length;
        // 헬린이 탈출 전이 아니면, 오늘 체크인 한 번으로 새 칭호를 얻었으니 그 전은 그 칭호까지 한 번 남은 모습이다
        const isBeforeEscape = newTitle.threshold <= novice.threshold;
        const labels = isBeforeEscape
            ? getEscapeLabels(growth.xp_titles, beforeXp, novice.threshold)
            : {statusLabel: formatTitleCount(growth, earnedTitleCount), goalLabel: '', amountLabel: `${FormatMemberTitle[newTitle.title]}까지 1일`};

        return {
            xpTitle: findXpTitleAt(growth.xp_titles, beforeXp),
            earnedTitleCount,
            ...labels,
            percent: beforeXp / (isBeforeEscape ? novice : newTitle).threshold * 100,
        };
    }

    const current = {xpTitle: growth.xp_title, earnedTitleCount: growth.earned_title_count};
    const statusLabel = formatTitleCount(growth, growth.earned_title_count);

    if (phase === 'earned') {
        return {...current, xpTitle: newTitle.title, statusLabel, goalLabel: `새 칭호 ${FormatMemberTitle[newTitle.title]} 획득`, amountLabel: '', percent: 100};
    }

    const progress = getNextXpTitleProgress(growth);
    if (progress === null) return {...current, statusLabel, goalLabel: '모든 칭호 획득', amountLabel: '', percent: 100};

    if (growth.goal_title === MemberTitle.NOVICE) {
        return {...current, ...getEscapeLabels(growth.xp_titles, growth.xp, novice.threshold), percent: growth.xp / novice.threshold * 100};
    }

    return {
        ...current,
        statusLabel,
        goalLabel: formatNextMilestone(growth.attendance_count),
        amountLabel: `${FormatMemberTitle[growth.goal_title]}까지 ${formatNumber(growth.remaining_check_ins)}일`,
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
                        <p className={`font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[15px] ${secondaryTextClassName}`}>{gauge.statusLabel}</p>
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
