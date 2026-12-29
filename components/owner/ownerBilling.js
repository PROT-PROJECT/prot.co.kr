import {FormatSubscriptionStatus, SubscriptionPaymentStatus, SubscriptionStatus} from "@/enums/statuses";
import {SubscriptionEndReason} from "@/enums/types";
import {badgeTones} from "@/components/owner/ownerClassNames";
import {addDays, formatDate, formatMonthDayOrFullDate} from "@/lib/util/utils";

// 이용요금(센터가 프로티에 내는 월 이용료, 고객 답 12-14)을 보여주는 화면들이 같이 쓰는 계산, 문구, 상태 뱃지
// 대표 웹 요금 결제 화면(BillingPanel), 결제 내역 표, 해지 신청 모달, 안내 배너, 설정 탭, 가입 완료 화면, 헬스장 바꾸기 메뉴와 관리자 웹 센터, 이용요금 결제 화면이 쓴다
// subscription: 구독 응답 (GET /api/owner/subscription, 대표와 관리자 센터 응답의 subscription). 날짜는 'YYYY-MM-DD' 글자라 그대로 앞뒤를 비교한다

// 결제 실패, 환불 뱃지 색. 결제 내역(PaymentBoard) 표의 환불과 같다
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

// 이용요금 결제 상태 뱃지 색 (SubscriptionPaymentStatus)
export const subscriptionPaymentStatusTones = {
    [SubscriptionPaymentStatus.CONFIRMING]: badgeTones.warning,
    [SubscriptionPaymentStatus.PAID]: badgeTones.success,
    [SubscriptionPaymentStatus.FAILED]: badgeTones.inactive,
    [SubscriptionPaymentStatus.REFUNDED]: alertTone,
};

// 구독 상태 뱃지 {label, tone}. 결제 없이 이용하는 센터는 구독 상태(도입 대기)와 상관없이 이용하고 있어 따로 적는다
export const getSubscriptionBadge = (subscription) => (
    subscription.is_exempt === 1
        ? {label: '결제 없이 이용 중', tone: badgeTones.success}
        : {label: FormatSubscriptionStatus[subscription.status], tone: subscriptionStatusTones[subscription.status]}
);

// 결제 카드 글자 '신한 1234-****-****-123*' (구독과 결제 내역이 같은 칸 이름을 쓴다). 카드사를 알 수 없는 카드는 번호만 쓴다
export const getCardText = ({card_company: cardCompany, card_number: cardNumber}) => [cardCompany, cardNumber].filter(Boolean).join(' ');

// 결제할 이용요금이 없는 센터인지 (결제 없이 이용하고 이용요금도 등록되지 않음). 이 센터는 요금 결제 탭과 화면을 보여주지 않는다
export const hasNoBilling = (subscription) => subscription.is_exempt === 1 && subscription.monthly_price === null;

// 이용요금을 결제해야 이용할 수 있는 새 센터의 첫 결제 안내 (가입 완료 화면, 지점 추가 완료 모달)
// 새 센터는 서버가 기본 월 이용요금을 넣어 바로 결제할 수 있다 (사용자 지시 12-18, 백엔드 CenterSubscription::createFor). 금액이 없는 센터(기본 금액을 비운 서버)는 프로티가 등록할 때까지 기다린다
export const getFirstPaymentGuide = (subscription) => (subscription.monthly_price === null
    ? '프로티에서 이용요금을 등록해드리면 요금 결제 화면에서 결제하고 이용하실 수 있어요.'
    : '요금 결제 화면에서 이용요금을 결제하시면 바로 이용하실 수 있어요.');

// 지금 화면에서 결제할 이용요금이 있는지 (첫 결제, 밀린 이용요금, 이용이 끝난 뒤 다시 하는 결제). 이때 카드를 등록하면 바로 결제된다 (백엔드 CenterSubscription::needsPayment)
export const isPaymentDue = (subscription) => [SubscriptionStatus.PENDING, SubscriptionStatus.PAST_DUE, SubscriptionStatus.ENDED].includes(subscription.status);

// 매달 결제하는 센터인데 등록된 카드가 없는지 (지점 이관, 이관받은 뒤 해지 취소). 지금 낼 요금은 없어 카드를 등록해도 결제되지 않고 다음 결제일부터 결제된다
export const needsCard = (subscription) => subscription.status === SubscriptionStatus.ACTIVE && subscription.is_exempt === 0 && subscription.monthly_price !== null && subscription.card_number === null;

// 결제한 이용 기간의 다음 날. 다음 이용 기간의 첫날이자 결제일이다
export const getNextBillingOn = (subscription) => addDays(subscription.period_ended_on, 1);

// 그 결제일에 결제되는 금액 (부가세 포함). 금액 변경을 예약했고 적용하는 날이 됐으면 바꾼 금액이다
export const getChargeAmountOn = (subscription, billingOn) => (
    subscription.scheduled_price_on !== null && subscription.scheduled_price_on <= billingOn ? subscription.scheduled_charge_amount : subscription.charge_amount
);

// 결제하지 못한 이용요금을 다시 결제하는 날 안내 (결제 실패 상태). next_charge_on 은 다음에 다시 결제하는 날이고 그날을 넣어 remaining_retry_count 번 다시 결제한다
export const getRetryGuide = (subscription) => {
    const retryDate = formatMonthDayOrFullDate(subscription.next_charge_on);

    return subscription.remaining_retry_count > 1
        ? `${retryDate}부터 하루 한 번씩 ${subscription.remaining_retry_count}번 다시 결제하고, 마지막 결제까지 실패하면 이용이 바로 종료돼요.`
        : `${retryDate}에 마지막으로 다시 결제하고, 실패하면 이용이 바로 종료돼요.`;
};

// 이용이 끝난 센터를 마지막으로 이용한 날 (YYYY-MM-DD)
// 결제한 기간 안에 해지를 신청한 센터는 기간이 지난 뒤에 종료로 바뀌어서(subscriptions:end-canceled, 요금 결제 화면을 열 때) 결제한 기간의 마지막 날로 본다.
// 결제 실패와 결제한 기간이 지난 뒤(결제일의 결제 전, 다시 결제하는 중) 신청해 바로 끝난 해지는 종료된 날이다
export const getLastUsedOn = (subscription) => {
    const isPeriodCompleted = subscription.end_reason === SubscriptionEndReason.CANCELED
        && subscription.period_ended_on !== null
        && formatDate(subscription.cancel_requested_at) <= subscription.period_ended_on;

    return isPeriodCompleted ? subscription.period_ended_on : formatDate(subscription.ended_at);
};
