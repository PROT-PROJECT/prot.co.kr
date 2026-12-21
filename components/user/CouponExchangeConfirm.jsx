'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {growthBottomBarClassName, growthBottomButtonClassName, growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {
    COUPON_TICKET_IMAGE_SRC,
    IssuedCouponCard,
    RewardScreenHeader,
    rewardAccentTextClassName,
    rewardCardClassName,
    rewardDividerClassName,
    rewardMainClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import useExchangeCouponsQuery, {exchangeCouponsQueryKey} from "@/hooks/useExchangeCouponsQuery";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import couponsApi from "@/lib/api/couponsApi";
import {showConfirm} from "@/lib/util/dialog";
import {COUPON_EXCHANGE_STATES, POINT_EXCHANGE_PATH} from "@/lib/util/constants";
import {createRequestKey, formatCouponCondition, formatPoint} from "@/lib/util/utils";

const rowNameClassName = `min-w-0 font-normal text-[15px] leading-[18px] ${rewardSecondaryTextClassName}`;
const rowValueClassName = 'flex-none font-bold whitespace-nowrap text-right text-[15px] leading-[18px]';

const listItemClassName = 'flex font-normal text-[15px] leading-[18px]';

const formatUsageCondition = (coupon) => (coupon.min_payment_amount > 0 ? `${formatCouponCondition(coupon)} 적용` : `${coupon.target_label} 결제 시 적용`);

const usageSteps = [
    '트레이너를 골라 PT를 예약하세요.',
    '결제할 때 쿠폰을 선택하세요.',
    '할인된 금액으로 결제하면 사용이 완료돼요.',
];

export default function CouponExchangeConfirm({couponId}) {
    const {data, isLoading, isError} = useExchangeCouponsQuery();
    const [exchangeResult, setExchangeResult] = useState(null);

    if (exchangeResult !== null) return <ExchangeComplete exchangeResult={exchangeResult}/>;

    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="교환 확인" fallbackHref={POINT_EXCHANGE_PATH}/>

            {isError ? null : isLoading ? <CouponExchangeSkeleton/> : (
                <ExchangeConfirmContent coupons={data.coupons} balance={data.balance} couponId={couponId} onExchanged={setExchangeResult}/>
            )}
        </div>
    );
}

function ExchangeConfirmContent({coupons, balance, couponId, onExchanged}) {
    const queryClient = useQueryClient();
    const [exchangeKey] = useState(createRequestKey);
    const coupon = coupons.find(item => String(item.id) === couponId);

    const exchangeMutation = useMutation({
        mutationFn: () => couponsApi.exchange(coupon.id, {exchange_key: exchangeKey}).then(response => response.data.data),
        onSuccess: (result) => {
            onExchanged(result);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: exchangeCouponsQueryKey}),
                queryClient.invalidateQueries({queryKey: pointSummaryQueryKey}),
                queryClient.invalidateQueries({queryKey: ['user-coupons']}),
            ]);
        },
        onError: () => queryClient.invalidateQueries({queryKey: exchangeCouponsQueryKey}),
    });

    if (coupon === undefined) {
        return <EmptyNotice className="mx-[20px] mt-[32.25px]">지금은 교환할 수 없는 할인권이에요</EmptyNotice>;
    }

    const exchangeState = coupon.exchange_state;

    const confirmExchange = async () => {
        const isConfirmed = await showConfirm({
            title: `${formatPoint(coupon.required_point)}로 교환할까요?`,
            description: '교환한 할인권은 포인트로 되돌릴 수 없어요.',
            confirmLabel: '교환하기',
            cancelLabel: '닫기',
        });

        if (isConfirmed) exchangeMutation.mutate();
    };

    return (
        <>
            <main className={rewardMainClassName}>
                <ExchangeCouponSummary coupon={coupon}/>
                <ExchangePointCard coupon={coupon} balance={balance} exchangeState={exchangeState}/>
                <CouponConditionCard coupon={coupon}/>
            </main>

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                {exchangeState === COUPON_EXCHANGE_STATES.UNAVAILABLE && (
                    <p className={`mb-[10px] text-center font-bold break-keep text-[14px] leading-[17px] ${rewardAccentTextClassName}`}>
                        {coupon.exchange_rejected_message}
                    </p>
                )}
                <button
                    type="button"
                    onClick={confirmExchange}
                    disabled={exchangeState !== COUPON_EXCHANGE_STATES.AVAILABLE || exchangeMutation.isPending}
                    className={`rounded-[16px] ${growthBottomButtonClassName}`}
                >
                    {`${formatPoint(coupon.required_point)}로 교환하기`}
                </button>
            </div>
        </>
    );
}

function ExchangeCouponSummary({coupon}) {
    return (
        <section className="mx-[20px] mt-[32.25px] flex flex-col items-center overflow-hidden rounded-[24px] bg-[rgba(245,67,54,0.05)] px-[16px] pt-[3px] pb-[16px] dark:bg-[var(--prot-dark-brand-tint)]">
            <Img src={COUPON_TICKET_IMAGE_SRC} width={154} height={116} className="relative -left-[2px] h-[115.5px] w-[154px] max-w-none flex-none object-contain" alt=""/>
            <h2 className={`mt-[18.5px] text-center font-bold break-keep wrap-anywhere text-[24px] leading-[29px] ${rewardPrimaryTextClassName}`}>{coupon.name}</h2>
            <p className={`mt-[10px] text-center font-normal text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>등록한 센터에서 사용</p>
        </section>
    );
}

function ExchangePointCard({coupon, balance, exchangeState}) {
    const isShortage = exchangeState === COUPON_EXCHANGE_STATES.SHORTAGE;

    return (
        <dl className={`mx-[20px] mt-[21px] rounded-[20px] px-[17px] pt-[21px] pb-[23px] ${rewardCardClassName}`}>
            <div className="flex items-start justify-between gap-[12px]">
                <dt className={rowNameClassName}>보유 포인트</dt>
                <dd className={`${rowValueClassName} ${rewardPrimaryTextClassName}`}>{formatPoint(balance)}</dd>
            </div>
            <div className="mt-[22px] flex items-start justify-between gap-[12px]">
                <dt className={rowNameClassName}>교환 포인트</dt>
                <dd className={`${rowValueClassName} ${rewardPrimaryTextClassName}`}>{`−${formatPoint(coupon.required_point)}`}</dd>
            </div>
            <div className={`mt-[21px] ${rewardDividerClassName}`}/>
            {isShortage ? (
                <div className="mt-[18px] flex items-start justify-between gap-[12px]">
                    <dt className={rowNameClassName}>모자란 포인트</dt>
                    <dd className={`${rowValueClassName} ${rewardAccentTextClassName}`}>{formatPoint(coupon.shortage_point)}</dd>
                </div>
            ) : (
                <div className="mt-[18px] flex items-start justify-between gap-[12px]">
                    <dt className={rowNameClassName}>교환 후 잔액</dt>
                    <dd className={`${rowValueClassName} ${rewardPrimaryTextClassName}`}>{formatPoint(balance - coupon.required_point)}</dd>
                </div>
            )}
        </dl>
    );
}

function CouponConditionCard({coupon}) {
    return (
        <section className={`mx-[20px] mt-[23px] min-h-[165px] rounded-[20px] px-[17px] pt-[19px] pb-[19px] ${rewardCardClassName}`}>
            <h2 className={`font-bold text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>사용 전 확인해 주세요</h2>
            <ul className={`mt-[20px] ${rewardSecondaryTextClassName}`}>
                <ConditionItem>{formatUsageCondition(coupon)}</ConditionItem>
                <ConditionItem>{`발급일로부터 ${coupon.valid_days}일 동안 사용 가능`}</ConditionItem>
                <ConditionItem>결제당 1장, 다른 할인과 중복 사용 불가</ConditionItem>
                {coupon.monthly_limit !== null && <ConditionItem>{`한 달에 ${coupon.monthly_limit}장까지 교환 가능`}</ConditionItem>}
            </ul>
        </section>
    );
}

function ConditionItem({children}) {
    return (
        <li className={listItemClassName}>
            <span className="flex-none whitespace-pre">{'•  '}</span>
            <span className="min-w-0 break-keep wrap-anywhere">{children}</span>
        </li>
    );
}

function ExchangeComplete({exchangeResult}) {
    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="내 쿠폰" fallbackHref={POINT_EXCHANGE_PATH}/>

            <main className={rewardMainClassName}>
                <h2 className={`mt-[44.25px] px-[20px] text-center font-bold text-[26px] leading-[31px] ${rewardPrimaryTextClassName}`}>교환이 완료됐어요</h2>
                <p className={`mt-[12px] px-[20px] text-center font-normal text-[15px] leading-[18px] ${rewardSecondaryTextClassName}`}>{`남은 포인트 ${formatPoint(exchangeResult.balance)}`}</p>
                <IssuedCouponCard userCoupon={exchangeResult.user_coupon} className="mx-[28px] mt-[33px]"/>
                <section className={`mx-[20px] mt-[28px] min-h-[155px] rounded-[20px] px-[17px] pt-[19px] pb-[19px] ${rewardCardClassName}`}>
                    <h3 className={`font-bold text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>앱에서 이렇게 사용하세요</h3>
                    <ol className={`mt-[21px] ${rewardSecondaryTextClassName}`}>
                        {usageSteps.map((step, index) => (
                            <li key={step} className={listItemClassName}>
                                <span className="flex-none whitespace-pre">{`${index + 1}   `}</span>
                                <span className="min-w-0 break-keep wrap-anywhere">{step}</span>
                            </li>
                        ))}
                    </ol>
                </section>
            </main>

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                <Link href="/trainers" replace className={`rounded-[16px] ${growthBottomButtonClassName}`}>쿠폰 사용하기</Link>
            </div>
        </div>
    );
}

function CouponExchangeSkeleton() {
    return (
        <main aria-busy="true" className={rewardMainClassName}>
            <Skeleton className="mx-[20px] mt-[32.25px] h-[209px] rounded-[24px]"/>
            <Skeleton className="mx-[20px] mt-[21px] h-[162px] rounded-[20px]"/>
            <Skeleton className="mx-[20px] mt-[23px] h-[165px] rounded-[20px]"/>
        </main>
    );
}
