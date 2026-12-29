'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import {getRetryGuide, needsCard} from "@/components/owner/ownerBilling";
import {bodySmallClassName, borderColorClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {SubscriptionStatus} from "@/enums/statuses";
import {OWNER_BILLING_PATH} from "@/lib/util/constants";
import {formatMonthDayOrFullDate} from "@/lib/util/utils";

// 이용요금이 결제되지 않았거나 해지를 신청했거나 결제 카드가 없는 센터의 대표 웹 모든 화면 위에 두는 안내 배너 (고객 답 12-14). 머리줄과 본문 사이에 있다
// 요금 결제 화면은 카드에 같은 안내가 있어 그리지 않는다 (BillingPanel)
// 값은 지금 센터 정보(GET /api/owner/center)의 subscription 이다. 받기 전과 받지 못했을 때는 그리지 않는다
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")

// 배너 문구. 안내할 상태가 아니면 null
const getBannerMessage = (subscription) => {
    if (subscription.status === SubscriptionStatus.PAST_DUE) {
        const cardGuide = subscription.card_number === null && subscription.is_billing_enabled === 1 ? '등록된 결제 카드가 없으니 카드를 등록해주세요. ' : '';
        return `이용요금이 결제되지 않았어요. ${cardGuide}${getRetryGuide(subscription)}`;
    }
    if (subscription.status === SubscriptionStatus.CANCEL_RESERVED) return `해지를 신청하셔서 ${formatMonthDayOrFullDate(subscription.period_ended_on)}까지 이용하실 수 있어요.`;
    // 카드를 등록할 수 없는 서버(자동결제 키 없음)에서는 버튼이 막혀 있어 알리지 않는다
    if (needsCard(subscription) && subscription.is_billing_enabled === 1) return `등록된 결제 카드가 없어요. 다음 결제일인 ${formatMonthDayOrFullDate(subscription.next_charge_on)} 전에 카드를 등록해주세요.`;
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
