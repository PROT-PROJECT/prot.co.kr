'use client';

import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {growthBottomBarClassName, growthBottomButtonClassName, growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {
    PointWalletCard,
    RewardScreenHeader,
    rewardAccentTextClassName,
    rewardCardClassName,
    rewardMainClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import usePointSummaryQuery, {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import pointsApi from "@/lib/api/pointsApi";
import {POINT_EXCHANGE_PATH} from "@/lib/util/constants";
import {formatMonthDayOrFullDate, formatPoint, formatSignedPoint, getNextPageParam, getTotal} from "@/lib/util/utils";

const pointHistoriesQueryKey = [...pointSummaryQueryKey, 'histories'];

const historyRowClassName = 'flex items-center justify-between gap-[12px] pr-[1px] not-first:mt-[13px] not-first:border-t not-first:border-[#ebe5e0] not-first:pt-[17px] dark:not-first:border-[var(--prot-dark-border-default)]';

const historyPointClassName = 'flex-none font-bold whitespace-nowrap text-[17px] leading-[20px]';

const formatExpiringNotice = (summary) => `${formatMonthDayOrFullDate(summary.expiring_on)}부터 ${formatPoint(summary.expiring_point)}가 소멸돼요.`;

export default function PointHistoryScreen() {
    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="포인트 내역" fallbackHref="/mypage"/>

            <main className={rewardMainClassName}>
                <PointSummarySection/>
                <h2 className={`mx-[20px] mt-[33px] font-bold text-[20px] leading-[24px] ${rewardPrimaryTextClassName}`}>최근 적립</h2>
                <PointHistoryCard/>
                <p className={`mx-[22px] mt-[33px] font-normal break-keep text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>포인트는 적립일로부터 12개월 동안 유효해요.</p>
            </main>

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                <Link href={POINT_EXCHANGE_PATH} className={`rounded-[16px] ${growthBottomButtonClassName}`}>혜택 교환하기</Link>
            </div>
        </div>
    );
}

function PointSummarySection() {
    const {data: summary, isLoading, isError} = usePointSummaryQuery();

    if (isError) return null;
    if (isLoading) return <Skeleton className="mx-[20px] mt-[29.25px] h-[157px] rounded-[24px]"/>;

    const isDisabledCenter = summary.is_point_enabled === 0;
    const hasExpiringPoint = summary.expiring_point > 0;

    return (
        <>
            <PointWalletCard
                balance={summary.balance}
                className="mx-[20px] mt-[29.25px] min-h-[157px] pb-[4.25px]"
                amountClassName="mt-[17px]"
                coinClassName="right-[13px] h-[101.25px] w-[135px]"
            />
            {(isDisabledCenter || hasExpiringPoint) && (
                <div className="mx-[22px] mt-[12px] flex flex-col gap-[4px]">
                    {isDisabledCenter && <p className={`font-bold break-keep text-[14px] leading-[17px] ${rewardAccentTextClassName}`}>{summary.disabled_message}</p>}
                    {hasExpiringPoint && <p className={`font-normal break-keep text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>{formatExpiringNotice(summary)}</p>}
                </div>
            )}
        </>
    );
}

function PointHistoryCard() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: pointHistoriesQueryKey,
        queryFn: ({pageParam}) => pointsApi.histories({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    if (isError) return null;

    if (isLoading) {
        return (
            <section aria-busy="true" className={`mx-[20px] mt-[16px] overflow-hidden rounded-[20px] ${rewardCardClassName}`}>
                <ul className="px-[16px] pt-[15px] pb-[18px]">
                    {[0, 1, 2, 3].map(index => <PointHistoryRowSkeleton key={index}/>)}
                </ul>
            </section>
        );
    }

    if (getTotal(data) === 0) {
        return (
            <section className={`mx-[20px] mt-[16px] overflow-hidden rounded-[20px] px-[16px] py-[17px] ${rewardCardClassName}`}>
                <EmptyNotice>아직 포인트 내역이 없어요</EmptyNotice>
            </section>
        );
    }

    return (
        <section className={`mx-[20px] mt-[16px] overflow-hidden rounded-[20px] ${rewardCardClassName}`}>
            <ul className="px-[16px] pt-[15px] pb-[17px]">
                <InfiniteList data={data} renderer={history => <PointHistoryRow key={history.id} history={history}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </section>
    );
}

function PointHistoryRow({history}) {
    const isEarned = history.point > 0;

    return (
        <li className={historyRowClassName}>
            <span className="flex min-w-0 flex-col gap-[6px]">
                <span className={`font-bold break-keep wrap-anywhere text-[16px] leading-[19px] ${rewardPrimaryTextClassName}`}>{history.reason_label}</span>
                <span className={`font-normal whitespace-nowrap text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>{formatMonthDayOrFullDate(history.created_at)}</span>
            </span>
            <span className={`${historyPointClassName} ${isEarned ? rewardAccentTextClassName : rewardPrimaryTextClassName}`}>{formatSignedPoint(history.point)}</span>
        </li>
    );
}

function PointHistoryRowSkeleton() {
    return (
        <li className={historyRowClassName}>
            <span className="flex flex-col gap-[6px]">
                <Skeleton as="span" className="my-[1.5px] block h-[16px] w-[120px] rounded-[4px]"/>
                <Skeleton as="span" className="my-[1.5px] block h-[13px] w-[56px] rounded-[4px]"/>
            </span>
            <Skeleton as="span" className="block h-[17px] w-[56px] rounded-[4px]"/>
        </li>
    );
}
