'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import {getRetryGuide} from "@/components/owner/ownerBilling";
import {bodySmallClassName, borderColorClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {SubscriptionStatus} from "@/enums/statuses";
import {OWNER_BILLING_PATH} from "@/lib/util/constants";
import {formatMonthDayOrFullDate} from "@/lib/util/utils";

const getBannerMessage = (subscription) => {
    if (subscription.status === SubscriptionStatus.PAST_DUE) return `이용요금이 결제되지 않았어요. ${getRetryGuide(subscription)}`;
    if (subscription.status === SubscriptionStatus.CANCEL_RESERVED) return `해지를 신청하셔서 ${formatMonthDayOrFullDate(subscription.period_ended_on)}까지 이용하실 수 있어요.`;
    return null;
};

export default function OwnerBillingBanner() {
    const pathname = usePathname();
    const {data: center} = useOwnerCenterQuery();
    const message = center === undefined ? null : getBannerMessage(center.subscription);

    if (message === null || pathname === OWNER_BILLING_PATH) return null;

    return (
        <div className={`flex flex-none flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px] border-b-[0.667px] bg-[var(--prot-color-supporting-fff8f7)] px-[28px] py-[10px] dark:bg-[var(--prot-dark-brand-tint)] ${borderColorClassName}`}>
            <p className={`min-w-0 font-semibold break-keep ${bodySmallClassName} ${primaryTextClassName}`}>{message}</p>
            <Link href={OWNER_BILLING_PATH} className={`flex h-[32px] flex-none items-center justify-center rounded-[10px] border px-[12px] font-semibold whitespace-nowrap ${labelSmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>요금 결제 보기</Link>
        </div>
    );
}
