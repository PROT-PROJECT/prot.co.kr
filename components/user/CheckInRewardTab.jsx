'use client';

import Link from "next/link";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {
    POINT_COIN_IMAGE_SRC,
    rewardAccentTextClassName,
    rewardCardClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import {formatPoint, formatRewardAmounts} from "@/lib/util/utils";

// 서버의 주간 목표 일수 (MemberGrowth::WEEKLY_GOAL_DAYS)
const WEEKLY_GOAL_DAYS = 3;

const getCopy = (reward) => {
    if (reward.is_this_week_achieved !== 1) {
        return {title: `${WEEKLY_GOAL_DAYS - reward.this_week_attendance_count}번 더 출석하면 목표 달성`, sub: `${reward.next_bonus_weeks}주 연속 달성하면 보너스를 받아요`, amounts: formatRewardAmounts(reward.next_bonus_point, reward.next_bonus_xp, ' · ')};
    }
    const bonus = reward.this_week_bonus;

    return bonus === null
        ? {title: '이번 주 목표 달성!', sub: `${reward.streak_weeks}주 연속 출석`, amounts: null}
        : {title: '이번 주 목표 달성!', sub: `${bonus.weeks}주 연속 출석 보너스`, amounts: formatRewardAmounts(bonus.point, bonus.xp, ' · ')};
};

// 체크인의 리워드 탭 (Figma 신규 페이지 '체크인' 471:1902): 이번 주 목표 카드와 내 포인트
export default function CheckInRewardTab({reward}) {
    if (reward === undefined) {
        return (
            <div aria-busy="true" className="mx-[20px] mt-[16px] flex flex-col gap-[12px]">
                <Skeleton className="h-[140px] w-full rounded-[20px]"/>
                <Skeleton className="h-[76px] w-full rounded-[20px]"/>
            </div>
        );
    }

    const {title, sub, amounts} = getCopy(reward);

    return (
        <div className="mx-[20px] mt-[16px] flex flex-col gap-[12px]">
            <Link href="/check-in/reward" className="relative flex min-h-[140px] flex-col items-start rounded-[20px] bg-[#f9f0ee] px-[18px] py-[18px] dark:bg-[var(--prot-dark-brand-tint)]">
                <span className={`rounded-full bg-[var(--prot-color-surface-default)] px-[8px] py-[3px] font-bold text-[12px] leading-[14px] dark:bg-[var(--prot-dark-surface-elevated)] ${rewardAccentTextClassName}`}>{`이번 주 ${Math.min(reward.this_week_attendance_count, WEEKLY_GOAL_DAYS)} / ${WEEKLY_GOAL_DAYS}회`}</span>
                <span className={`mt-[10px] max-w-[68%] font-bold break-keep text-[18px] leading-[22px] ${rewardPrimaryTextClassName}`}>{title}</span>
                <span className={`mt-[4px] max-w-[68%] break-keep text-[13px] leading-[17px] ${rewardSecondaryTextClassName}`}>{sub}</span>
                {amounts !== null && <span className={`mt-[8px] font-bold text-[16px] leading-[19px] ${rewardAccentTextClassName}`}>{amounts}</span>}
                <Img src={POINT_COIN_IMAGE_SRC} width={104} height={78} className="pointer-events-none absolute right-[10px] bottom-[14px] h-[78px] w-[104px] object-contain" alt=""/>
            </Link>

            {reward.is_point_enabled === 1 && (
                <section className={`flex items-center justify-between gap-[12px] rounded-[20px] px-[18px] py-[14px] ${rewardCardClassName}`}>
                    <div className="min-w-0">
                        <h2 className={`text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>내 포인트</h2>
                        <p className={`mt-[4px] font-bold text-[22px] leading-[26px] ${rewardPrimaryTextClassName}`}>{formatPoint(reward.point_balance)}</p>
                    </div>
                    <Link href="/mypage/points/exchange" className={`relative flex-none touch-target font-bold text-[14px] leading-[17px] ${rewardAccentTextClassName}`}>혜택 교환 ›</Link>
                </section>
            )}
        </div>
    );
}
