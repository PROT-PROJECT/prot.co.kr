'use client';

import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {growthBottomBarClassName, growthBottomButtonClassName, growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {
    POINT_COIN_IMAGE_SRC,
    RewardScreenHeader,
    rewardAccentTextClassName,
    rewardAmountClassName,
    rewardCardClassName,
    rewardDividerClassName,
    rewardMainClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import useCheckInRewardQuery from "@/hooks/useCheckInRewardQuery";
import useGoBack from "@/hooks/useGoBack";
import {formatNumber, formatPoint, formatRewardAmounts, formatSignedPoint} from "@/lib/util/utils";

const illustrationClassName = 'mx-[20px] mt-[23.25px] flex flex-col items-center overflow-hidden rounded-[28px] bg-[#f9f0ee] px-[16px] pt-[35.41px] pb-[26.29px] dark:bg-[var(--prot-dark-brand-tint)]';

const displayAmountClassName = 'font-bold whitespace-nowrap text-center text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)]';
const pointDisplayClassName = `${displayAmountClassName} text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]`;
const xpDisplayClassName = `${displayAmountClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

const detailNameClassName = `mt-[2px] min-w-0 font-normal text-[15px] leading-[18px] ${rewardSecondaryTextClassName}`;
const detailValueClassName = 'flex-none font-semibold whitespace-nowrap text-right text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const getIllustrationTitle = (todayReward) => {
    if (todayReward === null) {
        return '오늘은 아직 출석 전이에요';
    }
    if (todayReward.bonus_weeks === null) {
        return '오늘 출석 완료';
    }

    return `${todayReward.bonus_weeks}주 연속 목표 달성`;
};

const formatHoldings = (reward) => {
    const xpLabel = `${formatNumber(reward.xp)} XP`;

    return reward.is_point_enabled === 1 ? `${formatPoint(reward.point_balance)} · ${xpLabel}` : xpLabel;
};

export default function CheckInRewardDetail() {
    const {data: reward, isLoading, isError} = useCheckInRewardQuery();
    const goBack = useGoBack('/check-in');

    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="출석 리워드" fallbackHref="/check-in"/>

            {isError ? null : isLoading ? <CheckInRewardDetailSkeleton/> : (
                <main className={rewardMainClassName}>
                    <BonusIllustration todayReward={reward.today_reward}/>
                    <RewardDetailCard reward={reward}/>
                    <NextBonusCard reward={reward}/>
                </main>
            )}

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                <button type="button" onClick={goBack} className={`rounded-[16px] ${growthBottomButtonClassName}`}>리워드 확인하기</button>
            </div>
        </div>
    );
}

function BonusIllustration({todayReward}) {
    const illustrationTitle = getIllustrationTitle(todayReward);
    const point = todayReward === null ? 0 : todayReward.check_in_point + todayReward.bonus_point;
    const xp = todayReward === null ? 0 : todayReward.check_in_xp + todayReward.bonus_xp;

    return (
        <section className={illustrationClassName}>
            <h2 className={`text-center font-bold break-keep text-[15px] leading-[18px] ${rewardAccentTextClassName}`}>
                {illustrationTitle}
            </h2>
            <Img src={POINT_COIN_IMAGE_SRC} width={193} height={144} className="relative -left-[4px] mt-[20.31px] h-[144.382px] w-[192.509px] max-w-none flex-none object-contain" alt=""/>
            {todayReward !== null && (
                point > 0 ? (
                    <p className="relative -left-[0.25px] mt-[21.61px] grid w-[258.424px] grid-cols-2">
                        <span className={pointDisplayClassName}>{formatSignedPoint(point)}</span>
                        <span className={xpDisplayClassName}>{`+${formatNumber(xp)} XP`}</span>
                    </p>
                ) : (
                    <p className={`mt-[21.61px] ${xpDisplayClassName}`}>{`+${formatNumber(xp)} XP`}</p>
                )
            )}
        </section>
    );
}

function RewardDetailCard({reward}) {
    const todayReward = reward.today_reward;

    return (
        <section className={`mx-[20px] mt-[22px] rounded-[20px] px-[17px] pt-[16px] pb-[15px] ${rewardCardClassName}`}>
            <h2 className={`font-bold text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>적립 상세</h2>
            {todayReward === null ? (
                <EmptyNotice className="mt-[22px]">오늘 적립한 리워드가 없어요</EmptyNotice>
            ) : (
                <dl className="mt-[22px] flex flex-col gap-[16px]">
                    <div className="flex items-start justify-between gap-[12px]">
                        <dt className={detailNameClassName}>오늘 첫 체크인</dt>
                        <dd className={detailValueClassName}>{formatRewardAmounts(todayReward.check_in_point, todayReward.check_in_xp, ' · ')}</dd>
                    </div>
                    {todayReward.bonus_weeks !== null && (
                        <div className="flex items-start justify-between gap-[12px]">
                            <dt className={detailNameClassName}>{`${todayReward.bonus_weeks}주 연속 보너스`}</dt>
                            <dd className={detailValueClassName}>{formatRewardAmounts(todayReward.bonus_point, todayReward.bonus_xp, ' · ')}</dd>
                        </div>
                    )}
                </dl>
            )}
            <div className={`mt-[17px] ${rewardDividerClassName}`}/>
            <dl className="mt-[10px] flex items-start justify-between gap-[12px]">
                <dt className="min-w-0 font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{todayReward === null ? '현재 보유량' : '적립 후 보유량'}</dt>
                <dd className={detailValueClassName}>{formatHoldings(reward)}</dd>
            </dl>
        </section>
    );
}

function NextBonusCard({reward}) {
    const progressPercent = Math.min(100, reward.next_bonus_progress_weeks / reward.next_bonus_weeks * 100);
    const bonusAmounts = formatRewardAmounts(reward.next_bonus_point, reward.next_bonus_xp, ' · ');

    return (
        <section className={`mx-[20px] mt-[17px] rounded-[20px] pt-[15px] pr-[19px] pb-[17px] pl-[17px] ${rewardCardClassName}`}>
            <div className="flex items-start justify-between gap-[12px]">
                <h2 className={`min-w-0 font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${rewardPrimaryTextClassName}`}>{`다음 보너스 · ${reward.next_bonus_weeks}주 연속`}</h2>
                {bonusAmounts !== null && <span className={`mt-[1px] ${rewardAmountClassName}`}>{bonusAmounts}</span>}
            </div>
            <div className="mt-[5px] grid grid-cols-[55px_minmax(0,1fr)] items-start pr-[7px]">
                <span className={`font-normal whitespace-nowrap text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>{`${reward.next_bonus_progress_weeks} / ${reward.next_bonus_weeks}주`}</span>
                <span role="progressbar" aria-label="다음 보너스까지" aria-valuemin={0} aria-valuemax={reward.next_bonus_weeks} aria-valuenow={reward.next_bonus_progress_weeks} className="mt-[6px] h-[6px] overflow-hidden rounded-[3px] bg-[#ece6e2] dark:bg-[var(--prot-dark-surface-selected)]">
                    <span className="block h-full rounded-[3px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${progressPercent}%`}}/>
                </span>
            </div>
        </section>
    );
}

function CheckInRewardDetailSkeleton() {
    return (
        <main aria-busy="true" className={rewardMainClassName}>
            <Skeleton className="mx-[20px] mt-[23.25px] h-[306px] rounded-[28px]"/>
            <Skeleton className="mx-[20px] mt-[22px] h-[180px] rounded-[20px]"/>
            <Skeleton className="mx-[20px] mt-[17px] h-[79px] rounded-[20px]"/>
        </main>
    );
}
