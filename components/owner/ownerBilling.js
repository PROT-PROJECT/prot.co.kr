import {FormatSubscriptionStatus, SubscriptionPaymentStatus, SubscriptionStatus} from "@/enums/statuses";
import {SubscriptionEndReason} from "@/enums/types";
import {badgeTones} from "@/components/owner/ownerClassNames";
import {addDays, formatDate, formatMonthDayOrFullDate} from "@/lib/util/utils";

const alertTone = {
    className: 'bg-[var(--prot-color-supporting-fff8f7)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]',
    dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
};

const subscriptionStatusTones = {
    [SubscriptionStatus.PENDING]: badgeTones.inactive,
    [SubscriptionStatus.ACTIVE]: badgeTones.success,
    [SubscriptionStatus.PAST_DUE]: alertTone,
    [SubscriptionStatus.CANCEL_RESERVED]: badgeTones.warning,
    [SubscriptionStatus.ENDED]: badgeTones.inactive,
};

export const subscriptionPaymentStatusTones = {
    [SubscriptionPaymentStatus.CONFIRMING]: badgeTones.warning,
    [SubscriptionPaymentStatus.PAID]: badgeTones.success,
    [SubscriptionPaymentStatus.FAILED]: badgeTones.inactive,
    [SubscriptionPaymentStatus.REFUNDED]: alertTone,
};

export const getSubscriptionBadge = (subscription) => (
    subscription.is_exempt === 1
        ? {label: '결제 없이 이용 중', tone: badgeTones.success}
        : {label: FormatSubscriptionStatus[subscription.status], tone: subscriptionStatusTones[subscription.status]}
);

export const getCardText = ({card_company: cardCompany, card_number: cardNumber}) => [cardCompany, cardNumber].filter(Boolean).join(' ');

export const hasNoBilling = (subscription) => subscription.is_exempt === 1 && subscription.monthly_price === null;

export const getFirstPaymentGuide = (subscription) => (subscription.monthly_price === null
    ? '프로티에서 이용요금을 등록해드리면 요금 결제 화면에서 결제하고 이용하실 수 있어요.'
    : '요금 결제 화면에서 이용요금을 결제하시면 바로 이용하실 수 있어요.');

export const isPaymentDue = (subscription) => [SubscriptionStatus.PENDING, SubscriptionStatus.PAST_DUE, SubscriptionStatus.ENDED].includes(subscription.status);

export const getNextBillingOn = (subscription) => addDays(subscription.period_ended_on, 1);

export const getChargeAmountOn = (subscription, billingOn) => (
    subscription.scheduled_price_on !== null && subscription.scheduled_price_on <= billingOn ? subscription.scheduled_charge_amount : subscription.charge_amount
);

export const getRetryGuide = (subscription) => {
    const retryDate = formatMonthDayOrFullDate(subscription.next_charge_on);

    return subscription.remaining_retry_count > 1
        ? `${retryDate}부터 하루 한 번씩 ${subscription.remaining_retry_count}번 다시 결제하고, 마지막 결제까지 실패하면 이용이 바로 종료돼요.`
        : `${retryDate}에 마지막으로 다시 결제하고, 실패하면 이용이 바로 종료돼요.`;
};

export const getLastUsedOn = (subscription) => {
    const isPeriodCompleted = subscription.end_reason === SubscriptionEndReason.CANCELED
        && subscription.period_ended_on !== null
        && formatDate(subscription.cancel_requested_at) <= subscription.period_ended_on;

    return isPeriodCompleted ? subscription.period_ended_on : formatDate(subscription.ended_at);
};
