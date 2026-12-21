'use client';

import {Suspense} from "react";
import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {growthBottomBarClassName, growthBottomButtonClassName, growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {IssuedCouponCard, RewardScreenHeader, RewardTabButton, rewardMainClassName} from "@/components/user/RewardScreenParts";
import useQueryForm from "@/hooks/useQueryForm";
import userCouponsApi from "@/lib/api/userCouponsApi";
import {USER_COUPON_TABS} from "@/lib/util/constants";
import {getNextPageParam, getTotal} from "@/lib/util/utils";
import {UserCouponStatus} from "@/enums/types";

const TRAINERS_PATH = '/trainers';

const getValidTab = (tab) => (USER_COUPON_TABS.some(couponTab => couponTab.key === tab) ? tab : USER_COUPON_TABS[0].key);

export default function UserCouponBox({tab}) {
    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="내 쿠폰 보관함" fallbackHref="/mypage"/>

            <main className={rewardMainClassName}>
                <Suspense fallback={<CouponTabSection selectedTab={getValidTab(tab)} isTabPending/>}>
                    <CouponTabs/>
                </Suspense>
            </main>

            <div className={`${growthBottomBarClassName} pb-[calc(24px+env(safe-area-inset-bottom))]`}>
                <Link href={TRAINERS_PATH} className={`rounded-[16px] ${growthBottomButtonClassName}`}>쿠폰 사용하기</Link>
            </div>
        </div>
    );
}

function CouponTabs() {
    const {form, setForm} = useQueryForm({tab: USER_COUPON_TABS[0].key});

    return <CouponTabSection selectedTab={getValidTab(form.tab)} onSelectTab={(tab) => setForm({tab})}/>;
}

function CouponTabSection({selectedTab, onSelectTab = () => {}, isTabPending = false}) {
    return (
        <>
            <div
                role="tablist"
                aria-label="쿠폰 상태"
                className="mt-[14px] flex items-start gap-[20px] pl-[22px]"
            >
                {USER_COUPON_TABS.map(couponTab => (
                    <RewardTabButton key={couponTab.key} label={couponTab.label} isSelected={couponTab.key === selectedTab} onSelect={() => onSelectTab(couponTab.key)}/>
                ))}
            </div>
            {isTabPending ? <UserCouponListSkeleton/> : <UserCouponList tab={selectedTab}/>}
        </>
    );
}

function UserCouponList({tab}) {
    const params = {tab};
    const {data, isLoading, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['user-coupons', params],
        queryFn: ({pageParam}) => userCouponsApi.index({...params, page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    if (isError) return null;
    if (isLoading || isPlaceholderData) return <UserCouponListSkeleton/>;

    if (getTotal(data) === 0) {
        return <EmptyNotice className="mx-[22px] mt-[16px]">{USER_COUPON_TABS.find(couponTab => couponTab.key === tab).emptyNotice}</EmptyNotice>;
    }

    return (
        <>
            <ul className="mx-[28px] mt-[14px] flex flex-col gap-[16px]">
                <InfiniteList data={data} renderer={userCoupon => (
                    <li key={userCoupon.id}>
                        {userCoupon.status === UserCouponStatus.AVAILABLE ? (
                            <IssuedCouponCard as={Link} href={TRAINERS_PATH} userCoupon={userCoupon}/>
                        ) : (
                            <IssuedCouponCard userCoupon={userCoupon}/>
                        )}
                    </li>
                )}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function UserCouponListSkeleton() {
    return (
        <div aria-busy="true" className="mx-[28px] mt-[14px]">
            <Skeleton className="h-[292px] rounded-[24px]"/>
        </div>
    );
}
