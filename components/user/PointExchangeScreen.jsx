'use client';

import Link from "next/link";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {growthBottomBarClassName, growthBottomButtonClassName, growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {
    COUPON_TICKET_IMAGE_SRC,
    PointWalletCard,
    RewardScreenHeader,
    rewardAccentTextClassName,
    rewardCardClassName,
    rewardMainClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import useExchangeCouponsQuery from "@/hooks/useExchangeCouponsQuery";
import usePointSummaryQuery from "@/hooks/usePointSummaryQuery";
import {COUPON_EXCHANGE_STATES, POINT_EXCHANGE_PATH, POINT_HISTORY_PATH, USER_COUPONS_PATH} from "@/lib/util/constants";
import {formatPoint} from "@/lib/util/utils";

const couponCardClassName = `flex items-start rounded-[20px] pt-[16px] pr-[17px] pb-[21.25px] pl-[9px] ${rewardCardClassName}`;

const chipClassName = 'flex-none rounded-[12px] px-[10px] py-[5px] font-bold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';
const availableChipClassName = `${chipClassName} bg-[#fff0e9] ${rewardAccentTextClassName} dark:bg-[var(--prot-dark-brand-tint)]`;
const waitingChipClassName = `${chipClassName} bg-[#f1f0ee] ${rewardSecondaryTextClassName} dark:bg-[var(--prot-dark-surface-selected)]`;

export default function PointExchangeScreen() {
    const {data, isLoading, isError} = useExchangeCouponsQuery();

    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="리워드 교환" fallbackHref={POINT_HISTORY_PATH}/>

            {isError ? null : isLoading ? <PointExchangeSkeleton/> : (
                <main className={rewardMainClassName}>
                    <PointWalletCard
                        balance={data.balance}
                        className="mx-[20px] mt-[28.25px] min-h-[152px] pt-[3.75px]"
                        amountClassName="mt-[20px]"
                        coinClassName="right-[10px] h-[104.25px] w-[139px]"
                    />
                    {data.is_point_enabled === 0 && <DisabledCenterNotice/>}
                    <h2 className={`mx-[20px] mt-[32px] font-bold text-[21px] leading-[25px] ${rewardPrimaryTextClassName}`}>센터에서 쓰는 할인권</h2>
                    <ExchangeCouponList coupons={data.coupons}/>
                </main>
            )}

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                <Link href={USER_COUPONS_PATH} className={`rounded-[16px] ${growthBottomButtonClassName}`}>내 쿠폰 보기</Link>
            </div>
        </div>
    );
}

function DisabledCenterNotice() {
    const {data: summary, isSuccess} = usePointSummaryQuery();

    if (!isSuccess || summary.disabled_message === null) return null;

    return (
        <p className={`mx-[22px] mt-[12px] font-bold break-keep text-[14px] leading-[17px] ${rewardAccentTextClassName}`}>
            {summary.disabled_message}
        </p>
    );
}

function ExchangeCouponList({coupons}) {
    if (coupons.length === 0) {
        return <EmptyNotice className="mx-[20px] mt-[21px]">아직 교환할 수 있는 할인권이 없어요</EmptyNotice>;
    }

    return (
        <ul className="mx-[20px] mt-[21px] flex flex-col gap-[16px]">
            {coupons.map(coupon => (
                <li key={coupon.id}>
                    <ExchangeCouponCard coupon={coupon}/>
                </li>
            ))}
        </ul>
    );
}

function ExchangeCouponCard({coupon}) {
    return (
        <Link href={`${POINT_EXCHANGE_PATH}/${coupon.id}`} className={couponCardClassName}>
            <Img src={COUPON_TICKET_IMAGE_SRC} width={77} height={58} className="mt-[4px] h-[57.75px] w-[77px] max-w-none flex-none object-contain" alt=""/>
            <span className="ml-[13px] flex min-w-0 flex-1 flex-col">
                <span className={`line-clamp-2 font-bold break-keep wrap-anywhere text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>{coupon.name}</span>
                <span className="mt-[13px] flex items-start justify-between gap-[8px]">
                    <span className={`mt-[2px] min-w-0 font-bold whitespace-nowrap text-[16px] leading-[19px] ${rewardAccentTextClassName}`}>{formatPoint(coupon.required_point)}</span>
                    <ExchangeStateChip exchangeState={coupon.exchange_state}/>
                </span>
            </span>
        </Link>
    );
}

function ExchangeStateChip({exchangeState}) {
    if (exchangeState === COUPON_EXCHANGE_STATES.AVAILABLE) return <span className={availableChipClassName}>교환 가능</span>;
    if (exchangeState === COUPON_EXCHANGE_STATES.SHORTAGE) return <span className={waitingChipClassName}>적립 중</span>;

    return (
        <span className={waitingChipClassName}>
            교환 불가
        </span>
    );
}

function PointExchangeSkeleton() {
    return (
        <main aria-busy="true" className={rewardMainClassName}>
            <Skeleton className="mx-[20px] mt-[28.25px] h-[152px] rounded-[24px]"/>
            <Skeleton className="mx-[20px] mt-[34px] h-[21px] w-[174px] rounded-[4px]"/>
            <div className="mx-[20px] mt-[23px] flex flex-col gap-[16px]">
                {[0, 1, 2].map(index => <Skeleton key={index} className="h-[101px] rounded-[20px]"/>)}
            </div>
        </main>
    );
}
