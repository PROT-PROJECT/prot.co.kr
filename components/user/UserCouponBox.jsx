'use client';

import {Suspense} from "react";
import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {
    CouponConditionCard,
    IssuedCouponCard,
    RewardScreenHeader,
    RewardTabButton,
    rewardBottomBarClassName,
    rewardBottomButtonClassName,
    rewardMainClassName,
    rewardScreenClassName,
} from "@/components/user/RewardScreenParts";
import useQueryForm from "@/hooks/useQueryForm";
import userCouponsApi from "@/lib/api/userCouponsApi";
import {USER_COUPON_TABS} from "@/lib/util/constants";
import {getNextPageParam, getTotal} from "@/lib/util/utils";
import {UserCouponStatus} from "@/enums/types";

const TRAINERS_PATH = '/trainers';

// 발급일부터 유효일까지 며칠인지 (서버 valid_until = 발급일 + 유효 일수 - 1)
const getValidDays = (userCoupon) => Math.round((Date.parse(userCoupon.valid_until) - Date.parse(userCoupon.issued_at.slice(0, 10))) / 86400000) + 1;

const getValidTab = (tab) => (USER_COUPON_TABS.some(couponTab => couponTab.key === tab) ? tab : USER_COUPON_TABS[0].key);

export default function UserCouponBox({tab}) {
    return (
        <div className={rewardScreenClassName}>
            <RewardScreenHeader title="내 쿠폰" fallbackHref="/mypage"/>

            <main className={rewardMainClassName}>
                <Suspense fallback={<CouponTabSection selectedTab={getValidTab(tab)} isTabPending/>}>
                    <CouponTabs/>
                </Suspense>
            </main>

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
            {/* 쓸 수 있는 쿠폰 탭에만 사용 버튼을 둔다 */}
            {selectedTab === USER_COUPON_TABS[0].key && (
                <div className={rewardBottomBarClassName}>
                    <Link href={TRAINERS_PATH} className={rewardBottomButtonClassName}>쿠폰 사용하기</Link>
                </div>
            )}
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

    // 시안의 보관함은 할인권 한 장과 사용 조건이다. 여러 장이면 조건이 어느 것인지 알 수 없어 목록만 보여 준다
    const onlyCoupon = tab === USER_COUPON_TABS[0].key && getTotal(data) === 1 ? data.pages[0].data[0] : null;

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
            {onlyCoupon && <CouponConditionCard coupon={{...onlyCoupon, valid_days: getValidDays(onlyCoupon), monthly_limit: null}}/>}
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
