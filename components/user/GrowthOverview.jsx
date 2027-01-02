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
import useAuth from "@/hooks/useAuth";
import useCenterQuery from "@/hooks/useCenterQuery";
import useCheckInRewardQuery from "@/hooks/useCheckInRewardQuery";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import usePointSummaryQuery from "@/hooks/usePointSummaryQuery";
import {POINT_HISTORY_PATH, WEEKLY_GOAL_DAYS} from "@/lib/util/constants";
import {formatEscapeRemaining, formatNumber, formatPoint, formatRewardAmounts, getNextMilestone, getRequiredDays, getTitleDays} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const cardTitleClassName = 'text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const bodyClassName = 'text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

const dividerClassName = 'h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]';

const mainClassName = 'px-[20px] pb-[calc(100px+env(safe-area-inset-bottom))]';

const bottomButtonClassName = `rounded-[26px] ${growthBottomButtonClassName}`;

// 리워드와 포인트는 덧붙이는 값이라 받지 못해도 화면을 오류 화면으로 바꾸지 않고 그 칸만 비운다
const optionalQueryConfig = {skipErrorPage: true};

export default function GrowthOverview() {
    const {data: growth, isLoading, isError} = useGrowthQuery();
    const rewardQuery = useCheckInRewardQuery(optionalQueryConfig);
    const pointSummaryQuery = usePointSummaryQuery(optionalQueryConfig);
    // 다시 받기에 실패하면 전날이나 이전 지점의 값을 남기지 않고 그 칸을 비운다
    const reward = rewardQuery.isError ? undefined : rewardQuery.data;
    const pointSummary = pointSummaryQuery.isError ? undefined : pointSummaryQuery.data;
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const isPointEnabled = (reward ?? pointSummary)?.is_point_enabled === 1;
    // 첫 출석 전. 출석 횟수는 지점별이라 칭호(계정 단위)로 본다
    const isFirstVisit = growth?.earned_title_count === 0;
    const {user} = useAuth();
    // 첫 출석 적립량은 지점 설정이다. 값을 주지 않는 서버에서는 기본값 100
    const {data: center} = useCenterQuery(user?.center_id, {enabled: isFirstVisit && user?.center_id != null, config: optionalQueryConfig});
    const firstCheckInPoint = isPointEnabled ? center?.check_in_point ?? 100 : 0;

    return (
        <div className={growthScreenClassName}>
            <GrowthScreenHeader
                title="나의 성장"
                titleClassName="font-bold text-[19px] leading-[23px] text-[#201d1c] dark:text-[color:var(--prot-dark-text-primary)]"
                fallbackHref="/mypage"
                paddingTopClassName="pt-[10px]"
                action={(
                    <button type="button" aria-label="출석과 칭호 안내" onClick={() => setIsGuideOpen(true)} disabled={growth === undefined} className="relative block size-[22px] cursor-pointer touch-target disabled:cursor-default">
                        <ThemeImg src="/images/user-growth/icon_info.svg" darkSrc="/images/user-growth/icon_info_dark.svg" width={22} height={22} alt=""/>
                    </button>
                )}
            />

            {/* 실패 문구는 axiosInstance 가 알림으로 띄운다. 머리줄의 뒤로가기로 나갈 수 있다 */}
            {isError ? null : isLoading ? <GrowthOverviewSkeleton/> : (
                <>
                    <main className={mainClassName}>
                        <RepresentativeTitleBanner growth={growth} isFirstVisit={isFirstVisit}/>
                        <AttendanceCard growth={growth} isFirstVisit={isFirstVisit}/>
                        <BestTitleCard growth={growth} isFirstVisit={isFirstVisit} firstCheckInPoint={firstCheckInPoint}/>
                        {reward?.today_reward && <TodayRewardCard todayReward={reward.today_reward}/>}
                        {!isFirstVisit && pointSummary?.is_menu_visible === 1 && <PointRow balance={pointSummary.balance} isExchangeable={pointSummary.is_point_enabled !== 0}/>}
                        <StreakCard growth={growth}/>
                    </main>
                    <div className={`${growthBottomBarClassName} pb-[calc(28px+env(safe-area-inset-bottom))]`}>
                        {isFirstVisit ? (
                            <button type="button" onClick={() => setIsGuideOpen(true)} className={bottomButtonClassName}>출석과 칭호 안내</button>
                        ) : (
                            <Link href="/mypage/growth/titles" className={bottomButtonClassName}>
                                {`칭호 보관함 보기 · ${growth.earned_title_count} / ${growth.title_count}개`}
                            </Link>
                        )}
                    </div>
                    <GrowthGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} xpTitles={growth.xp_titles} isPointEnabled={isPointEnabled}/>
                </>
            )}
        </div>
    );
}

function RepresentativeTitleBanner({growth, isFirstVisit}) {
    const accentClassName = `font-semibold whitespace-nowrap text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)] ${bodySmallClassName}`;

    return (
        <section className="mt-[24px] flex h-[168px] flex-col items-center justify-center gap-[10px] rounded-[20px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {isFirstVisit ? (
                <>
                    <h2 className={accentClassName}>{`첫 출석을 하면 ${FormatMemberTitle[MemberTitle.STARTER]}가 돼요`}</h2>
                    <p className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{`모은 칭호 ${growth.earned_title_count} / ${growth.title_count}개`}</p>
                </>
            ) : (
                <>
                    <h2 className={accentClassName}>대표 칭호</h2>
                    <TitleNameplate title={growth.representative_title} size="large"/>
                    <p className={`w-full text-center font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatNumber(growth.representative_title_user_count)}명의 회원만이 얻었어요.</p>
                </>
            )}
        </section>
    );
}

// '70일 출석까지' 는 누적 출석 일수로 센다. 칭호까지 일수는 서버의 remaining_check_ins 다
const formatMilestone = (growth, isFirstVisit) => {
    if (isFirstVisit) return `첫 출석 시 ${FormatMemberTitle[MemberTitle.STARTER]}, 3일 출석 시 ${FormatMemberTitle[MemberTitle.HELLINI]}예요.`;
    if (growth.goal_title === null) return '모든 칭호를 얻었어요.';
    if (growth.goal_title === MemberTitle.NOVICE) return formatEscapeRemaining(growth.remaining_check_ins);

    const titleText = `${FormatMemberTitle[growth.goal_title]}까지 ${formatNumber(growth.remaining_check_ins)}일`;
    if (growth.remaining_check_ins < 6) return titleText;

    const days = getTitleDays(growth);
    const milestone = getNextMilestone(days);

    return `${formatNumber(milestone)}일 출석까지 ${milestone - days}일 · ${titleText}`;
};

function AttendanceCard({growth, isFirstVisit}) {
    const goal = growth.xp_titles.find(title => title.title === growth.goal_title);
    const percent = goal === undefined ? 100 : getTitleDays(growth) / getRequiredDays(goal) * 100;

    return (
        <section className={`mt-[16px] min-h-[118px] rounded-[18px] px-[17px] pt-[13px] pb-[22px] ${growthCardClassName}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 className={`font-semibold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>누적 출석</h2>
                <p className={`text-right font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`}>{formatNumber(getTitleDays(growth))}일</p>
            </div>
            <div className="mt-[13px] h-[6px] overflow-hidden rounded-[3px] bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]">
                <div className="h-full rounded-[3px] bg-[var(--prot-color-brand-primary)]" style={{width: `${percent}%`}}/>
            </div>
            <p className={`mt-[13px] px-[9px] font-medium break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{formatMilestone(growth, isFirstVisit)}</p>
        </section>
    );
}

function BestTitleCard({growth, isFirstVisit, firstCheckInPoint}) {
    const columnClassName = 'flex min-w-0 flex-col gap-[4px]';
    const labelClassName = `font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`;
    const valueClassName = `font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`;

    return (
        <section className={`mt-[11px] min-h-[84px] rounded-[18px] px-[17px] pt-[14px] pb-[14px] ${growthCardClassName}`}>
            <div className="relative grid grid-cols-2">
                <div className={columnClassName}>
                    <h2 className={labelClassName}>최고 획득 칭호</h2>
                    <p className={valueClassName}>{growth.xp_title === null ? '아직 없어요' : FormatMemberTitle[growth.xp_title]}</p>
                </div>
                <div className={`${columnClassName} pl-[20px]`}>
                    <h2 className={labelClassName}>누적 경험치</h2>
                    <p className={valueClassName}>{formatNumber(growth.xp)} XP</p>
                </div>
                <span aria-hidden="true" className="absolute top-0 left-1/2 h-full w-px bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            </div>
            {isFirstVisit && (
                <>
                    <hr className={`mt-[10px] ${dividerClassName}`}/>
                    <p className={`mt-[9px] px-[9px] font-medium break-keep ${captionClassName} ${secondaryTextClassName}`}>{firstCheckInPoint > 0 ? `첫 인증에 ${formatNumber(firstCheckInPoint)} P와 10 XP를 받을 수 있어요.` : '첫 인증에 10 XP를 받을 수 있어요.'}</p>
                </>
            )}
        </section>
    );
}

function TodayRewardCard({todayReward}) {
    const {check_in_point: checkInPoint, check_in_xp: checkInXp, bonus_weeks: bonusWeeks, bonus_point: bonusPoint, bonus_xp: bonusXp} = todayReward;
    const valueClassName = `font-semibold whitespace-nowrap ${primaryTextClassName}`;
    const rowClassName = 'flex items-center justify-between gap-[12px]';

    return (
        <section className={`mt-[16px] rounded-[18px] px-[17px] pt-[15px] pb-[19px] ${growthCardClassName}`}>
            <div className={rowClassName}>
                <h2 className={`pl-[6px] font-semibold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>오늘의 적립 내역</h2>
                <p className={`${bodyClassName} ${valueClassName}`}>{formatRewardAmounts(checkInPoint + bonusPoint, checkInXp + bonusXp, ' · ')}</p>
            </div>
            <dl className={`mt-[11px] flex flex-col gap-[9px] ${bodySmallClassName}`}>
                <div className={rowClassName}>
                    <dt className={`font-normal ${primaryTextClassName}`}>오늘 첫 출석</dt>
                    <dd className={valueClassName}>{formatRewardAmounts(checkInPoint, checkInXp, ' · ')}</dd>
                </div>
                {bonusWeeks !== null && (
                    <div className={rowClassName}>
                        <dt className={`font-normal ${primaryTextClassName}`}>{`${bonusWeeks}주 연속 달성`}</dt>
                        <dd className={valueClassName}>{formatRewardAmounts(bonusPoint, bonusXp, ' · ')}</dd>
                    </div>
                )}
            </dl>
            {bonusWeeks !== null && (
                <>
                    <hr className={`mt-[7px] ${dividerClassName}`}/>
                    <p className={`mt-[8px] px-[9px] font-normal break-keep ${captionClassName} ${secondaryTextClassName}`}>{`${bonusWeeks}주 연속 3일씩 출석해 보너스를 받았어요.`}</p>
                </>
            )}
        </section>
    );
}

function PointRow({balance, isExchangeable}) {
    return (
        <Link href={POINT_HISTORY_PATH} className={`mt-[12px] flex min-h-[66px] items-center gap-[12px] rounded-[18px] px-[15px] py-[11px] ${growthCardClassName}`}>
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className={`font-bold whitespace-nowrap ${bodyClassName} ${primaryTextClassName}`}>{`내 포인트 ${formatPoint(balance)}`}</span>
                <span className={`font-normal whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{isExchangeable ? '적립 내역 확인 및 쿠폰 교환' : '적립 내역 확인'}</span>
            </span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </Link>
    );
}

// 피그마에 없는 예비 시안: 시안에 맞추기 전부터 있던 연속 주 수와 이번 주 출석을 아래에 남긴다
function StreakCard({growth}) {
    const count = growth.this_week_attendance_count;
    const remaining = WEEKLY_GOAL_DAYS - count;
    const next = growth.xp_titles.find(title => title.title === growth.next_xp_title);

    return (
        <section className={`mt-[12px] rounded-[18px] px-[17px] pt-[14px] pb-[14px] ${growthCardClassName}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 className={`font-semibold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>이번 회차</h2>
                <p className={`text-right font-bold whitespace-nowrap ${cardTitleClassName} ${primaryTextClassName}`}>{growth.streak_weeks}주 연속</p>
            </div>
            <hr className={`mt-[10px] ${dividerClassName}`}/>
            <p className={`mt-[9px] font-medium break-keep ${captionClassName} ${secondaryTextClassName}`}>
                {`이번 주 ${count}/${WEEKLY_GOAL_DAYS}일, ${remaining > 0 ? `${remaining}일 더 출석하면 목표 달성이에요.` : '목표를 달성했어요.'}`}
            </p>
            <p className={`mt-[4px] font-medium break-keep ${captionClassName} ${secondaryTextClassName}`}>
                {`${growth.xp_title === null ? '칭호 획득 전' : `현재 칭호 ${FormatMemberTitle[growth.xp_title]}`} · ${next === undefined ? '모든 칭호를 얻었어요.' : `${FormatMemberTitle[next.title]}까지 ${formatNumber(getRequiredDays(next) - getTitleDays(growth))}일 남았어요.`}`}
            </p>
        </section>
    );
}

function GrowthOverviewSkeleton() {
    return (
        <main aria-busy="true" className={mainClassName}>
            <Skeleton className="mt-[24px] h-[168px] w-full rounded-[20px]"/>
            <Skeleton className="mt-[16px] h-[118px] w-full rounded-[18px]"/>
            <Skeleton className="mt-[11px] h-[84px] w-full rounded-[18px]"/>
        </main>
    );
}
