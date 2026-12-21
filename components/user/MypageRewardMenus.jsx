'use client';

import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import Skeleton from "@/components/app/Skeleton";
import {menuRowClassName} from "@/components/app/commonClassNames";
import usePointSummaryQuery from "@/hooks/usePointSummaryQuery";
import {POINT_HISTORY_PATH, USER_COUPONS_PATH} from "@/lib/util/constants";
import {formatNumber, formatPoint} from "@/lib/util/utils";

export default function MypageRewardMenus() {
    const {data: summary, isLoading, isError} = usePointSummaryQuery();

    if (isLoading) {
        return (
            <>
                <Skeleton className="h-[47.33px] rounded-[18px]"/>
                <Skeleton className="h-[47.33px] rounded-[18px]"/>
            </>
        );
    }

    if (isError || summary.is_menu_visible === 0) return null;

    return (
        <div className="flex flex-col gap-[8px]">
            <Link href={POINT_HISTORY_PATH} className={menuRowClassName}>
                <MenuRowContent label="포인트" detail={formatPoint(summary.balance)}/>
            </Link>
            <Link href={USER_COUPONS_PATH} className={menuRowClassName}>
                <MenuRowContent label="쿠폰" detail={`${formatNumber(summary.available_coupon_count)}장`}/>
            </Link>
        </div>
    );
}
