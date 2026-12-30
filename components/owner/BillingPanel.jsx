'use client';

import InfoTip from "@/components/app/InfoTip";
import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {loadTossPayments} from "@tosspayments/tosspayments-sdk";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BillingCancelModal from "@/components/owner/BillingCancelModal";
import BillingDialog, {billingDialogPrimaryClassName} from "@/components/owner/BillingDialog";
import BillingPaymentBoard, {getPaidAmount, useSubscriptionPaymentsQuery} from "@/components/owner/BillingPaymentBoard";
import CenterExportCard from "@/components/owner/CenterExportCard";
import BillingTermsModal from "@/components/owner/BillingTermsModal";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {contractPhaseLabels, getContractPhase, getPhaseStatusText, getPhaseText} from "@/components/owner/ownerContract";
import {getCardText, getChargeAmountOn, getLastUsedOn, getNextBillingOn, getRetryGuide, getSubscriptionBadge, hasNoBilling, isPaymentDue, needsCard} from "@/components/owner/ownerBilling";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerSubscriptionQuery, {invalidateOwnerSubscription, useOwnerContractQuery} from "@/hooks/useOwnerSubscriptionQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {SubscriptionPaymentStatus, SubscriptionStatus} from "@/enums/statuses";
import {FormatSubscriptionEndReason} from "@/enums/types";
import {EMPTY_CELL_LABEL, OWNER_BILLING_PATH, PROT_EMAIL, PROT_PHONE, TOSS_PAYMENT_CANCELED_CODES, TOSS_USER_CANCEL_CODE} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatDate, formatMonthDayOrFullDate, formatNumber, getHrefWithSearchParams} from "@/lib/util/utils";
import {
    badgeTones,
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardClassName,
    settingsCardTitleClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
} from "@/components/owner/ownerClassNames";

/*
 * 설정 요금 결제의 센터 이용 요금 카드와 청구 내역 (고객 답 12-14, 설계서 17 이용요금.md). 센터가 프로티에 내는 월 이용요금을 토스페이먼츠 자동결제로 낸다. 회원이 센터에 내는 PT 결제와는 다른 돈이다
 * 배치와 글자는 Figma 센터 설정 및 계정 / 센터 관리 / 요금 결제다 (왼쪽 센터 이용 요금 카드, 오른쪽 청구 내역). 실결제액은 가장 최근에 결제한 청구 내역의 금액이다
 *   시안의 월 정가와 청구서 보기는 서버에 없어 자리만 두고 - 와 누를 수 없는 버튼이다
 * 카드: GET /api/owner/subscription. 상태마다 안내 문구(getNotice), 값(getRows), 버튼이 다르다
 *   이용요금이 등록되지 않은 센터는 프로티의 이메일과 전화번호를 보여준다. 요금제를 골라 신청하는 기능은 없다 (고객 답 12-14)
 *   등록한 카드는 지울 수 없고 변경만 한다. 이용이 끝나면 서버가 카드를 지워 다시 등록한다
 * 첫 결제와 이용이 끝난 뒤 다시 하는 결제(new_billing_day 가 있는 동안)는 카드를 등록하거나 변경할 때도, 등록한 카드로 지금 결제할 때도 먼저 결제 조건 동의 모달(BillingTermsModal)을 띄운다
 *   첫 결제가 거절되고 며칠 뒤 다시 결제하면 매월 결제일이 달라지고 그 사이 금액도 바뀔 수 있어 매번 동의받는다. 매달 결제하고 있는 센터의 카드 변경과 밀린 요금 결제는 조건이 바뀌지 않아 바로 한다
 * 카드 등록하고 결제하기, 카드 변경: 토스페이먼츠 카드 등록창(requestBillingAuth)을 연다
 *   등록창을 마치면 토스가 이 화면 주소로 돌려보내며 인증 키를 붙인다 (page.jsx 가 cardReturn 으로 넘긴다). 그 키를 서버로 한 번만 보내고 주소에서 지운다
 *   낼 이용요금이 있으면 서버가 카드를 등록하면서 바로 결제한다. 카드는 등록됐는데 결제가 거절될 수 있어 실패해도 구독을 다시 받는다
 * 결제됐는지 모르면 서버가 확인하는 동안(has_confirming_payment) 5초마다 다시 받고(useOwnerSubscriptionQuery) 버튼을 막는다. 확인이 끝나면 결과를 알린다
 * 거절 문구는 axiosInstance 가 공용 알림으로 띄운다
 */

const buttonClassName = `flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName}`;

const primaryButtonClassName = `${buttonClassName} border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const secondaryButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const priceClassName = `font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

// 안내 문구 상자. 결제 실패는 붉은 바탕이다
const noticeClassName = `mt-[16px] flex flex-col gap-[4px] rounded-[12px] px-[14px] py-[12px] break-keep ${bodySmallClassName} ${primaryTextClassName}`;
const defaultNoticeToneClassName = 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';
const failedNoticeToneClassName = 'bg-[var(--prot-color-supporting-fff8f7)] dark:bg-[var(--prot-dark-brand-tint)]';

// 센터 이용 요금 카드(왼쪽)와 청구 내역(오른쪽)
const columnsClassName = 'grid grid-cols-2 items-stretch gap-[20px]';

// 카드 등록창이 돌려보낼 주소. 토스가 성공이면 customerKey, authKey 를, 실패면 code, message 를 뒤에 붙인다 (page.jsx 의 getCardReturn 이 읽는다)
const getCardReturnUrl = (params) => `${location.origin}${getHrefWithSearchParams(OWNER_BILLING_PATH, params)}`;

// 이용이 끝난 이유와 날짜
const getEndedText = (subscription) => `${FormatSubscriptionEndReason[subscription.end_reason]}로 ${formatMonthDayOrFullDate(getLastUsedOn(subscription))}에 이용이 종료됐어요.`;

// 결제하지 못한 사유가 있는 첫 결제, 다시 하는 결제의 안내. 카드를 변경하면 서버가 바로 결제한다
const rejectedCardNotice = '이용요금을 결제하지 못했어요. 카드를 변경하시면 변경하신 카드로 바로 결제돼요.';

// 상태별 안내 문구 {isFailed: 붉은 바탕인지, lines}. 안내할 것이 없으면 null
const getNotice = (subscription) => {
    if (subscription.has_confirming_payment === 1) {
        return {isFailed: false, lines: ['결제 결과를 확인하고 있어요. 확인이 끝나면 이 화면에 바로 표시돼요.']};
    }

    // 이 서버에 자동결제 키가 없으면 카드를 등록하거나 결제할 수 없다. 결제를 안내하는 문구 대신 문의를 안내한다
    if (subscription.monthly_price !== null && subscription.is_billing_enabled === 0) {
        return {isFailed: false, lines: [...(subscription.status === SubscriptionStatus.ENDED ? [getEndedText(subscription)] : []), '지금은 카드를 등록하거나 결제하실 수 없어요. 프로티에 문의해주세요.']};
    }

    const isRejected = subscription.card_number !== null && subscription.failure_message !== null;

    if (subscription.status === SubscriptionStatus.PAST_DUE) {
        const payGuide = subscription.card_number === null ? '등록된 결제 카드가 없어요. 카드를 등록하시면' : '지금 결제하시거나 카드를 변경하시면';
        const amount = subscription.period_ended_on === null ? subscription.charge_amount : getChargeAmountOn(subscription, getNextBillingOn(subscription));
        return {isFailed: true, lines: [`이용요금이 결제되지 않았어요. ${getRetryGuide(subscription)}`, `${payGuide} ${amount === null ? '' : `${formatNumber(amount)}원이 `}바로 결제되고 계속 이용하실 수 있어요.`]};
    }

    if (subscription.status === SubscriptionStatus.CANCEL_RESERVED) {
        return {isFailed: false, lines: [`해지를 신청하셔서 ${formatMonthDayOrFullDate(subscription.period_ended_on)}까지 이용하실 수 있고 그 뒤로는 결제되지 않아요.`]};
    }

    if (subscription.status === SubscriptionStatus.ENDED) {
        const endedText = getEndedText(subscription);
        if (subscription.monthly_price === null) return {isFailed: false, lines: [endedText, '다시 이용하시려면 프로티에 문의해주세요. 프로티에서 이용요금을 등록해드리면 결제하고 이용하실 수 있어요.']};
        if (isRejected) return {isFailed: true, lines: [endedText, rejectedCardNotice]};
        return {isFailed: false, lines: [endedText, '카드를 등록하고 결제하시면 결제하신 날부터 다시 이용하실 수 있어요.']};
    }

    if (subscription.status === SubscriptionStatus.PENDING) {
        if (subscription.monthly_price === null) return {isFailed: false, lines: ['아직 이용요금이 등록되지 않았어요. 프로티에 도입을 문의해주세요.', '프로티에서 이용요금을 등록해드리면 이 화면에서 결제하고 바로 이용하실 수 있어요.']};
        if (isRejected) return {isFailed: true, lines: [rejectedCardNotice]};
        if (subscription.is_exempt === 1) return {isFailed: false, lines: ['지금은 이용요금을 결제하지 않고 이용하고 계세요. 카드를 등록하고 첫 결제를 마치시면 그날부터 매월 결제돼요.']};
        return {isFailed: false, lines: ['카드를 등록하고 첫 결제를 마치시면 바로 이용하실 수 있어요.']};
    }

    if (needsCard(subscription)) {
        return {isFailed: false, lines: [`등록된 결제 카드가 없어요. 다음 결제일인 ${formatMonthDayOrFullDate(subscription.next_charge_on)} 전에 카드를 등록해주세요. 지금 등록해도 바로 결제되지 않아요.`]};
    }

    return null;
};

// 상태에 맞는 값 줄 {label, value}. 값이 없는 줄은 뺀다
const getRows = (subscription) => {
    const {status} = subscription;
    const isEnded = status === SubscriptionStatus.ENDED;
    const formatRowDate = date => formatDate(date, '.');

    return [
        // 시안의 세 줄은 값이 없어도 - 로 둔다
        {label: '구독 주기', value: subscription.monthly_price === null ? EMPTY_CELL_LABEL : '지점별 매월'},
        {label: '결제 수단', value: subscription.card_number === null ? EMPTY_CELL_LABEL : getCardText(subscription)},
        {label: '다음 결제 예정일', value: status === SubscriptionStatus.ACTIVE ? formatRowDate(subscription.next_charge_on) : EMPTY_CELL_LABEL},
        // 카드가 없을 때의 실패 사유는 지워진 카드(지점을 넘긴 이전 대표의 카드)의 것이라 보여주지 않는다. 이용이 끝난 센터는 서버가 늘 카드를 지우므로 그대로 보여준다
        {label: '결제 실패 사유', value: isPaymentDue(subscription) && (subscription.card_number !== null || isEnded) ? subscription.failure_message : null},
        {label: '다음 재시도일', value: status === SubscriptionStatus.PAST_DUE ? formatRowDate(subscription.next_charge_on) : null},
        {label: '이용 종료일', value: status === SubscriptionStatus.CANCEL_RESERVED ? formatRowDate(subscription.period_ended_on) : null},
        {label: '이용 종료일', value: isEnded ? formatRowDate(getLastUsedOn(subscription)) : null},
        {label: '종료 사유', value: isEnded ? FormatSubscriptionEndReason[subscription.end_reason] : null},
    ].filter(row => row.value !== null);
};

// 결제를 마친 구독의 알림 문구
const getPaidAlert = (subscription) => ({
    title: '이용요금을 결제했어요',
    description: `${formatMonthDayOrFullDate(subscription.period_ended_on)}까지 이용하실 수 있고 다음 결제일은 ${formatMonthDayOrFullDate(subscription.next_charge_on)}이에요.`,
});

// cardReturn: 카드 등록창에서 돌아온 결과 {isSuccess, ...} (page.jsx 의 getCardReturn). 등록창을 거치지 않고 열었으면 null
export default function BillingPanel({cardReturn, className = ''}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const titleId = useId();
    const {data: center} = useOwnerCenterQuery();
    // 실결제액: 청구 내역 첫 쪽에서 가장 최근에 결제한 것
    const latestPayment = useSubscriptionPaymentsQuery(1).data?.data.find(payment => payment.paid_at !== null);
    const {data: subscription, isLoading, refetch} = useOwnerSubscriptionQuery();
    const {data: contract, isLoading: isContractLoading, refetch: refetchContract} = useOwnerContractQuery();
    const [termsModal, setTermsModal] = useState({isOpen: false, isPayNow: false});
    // 해지 관련 창 (BillingCancelModal 의 step)
    const [cancelStep, setCancelStep] = useState(null);
    const [isBillOpen, setIsBillOpen] = useState(false);
    const isCardReturnHandledRef = useRef(false);
    const wasConfirmingRef = useRef(false);

    const refreshSubscription = () => invalidateOwnerSubscription(queryClient);

    // 결과를 모르는 결제(has_confirming_payment)는 알리지 않고 카드의 안내가 확인하고 있다고 보여준다
    const announceCard = ({subscription: nextSubscription, isCharged}) => {
        if (nextSubscription.has_confirming_payment === 1) return;

        showAlert(isCharged ? getPaidAlert(nextSubscription) : {
            title: '결제 카드를 등록했어요',
            description: `다음 결제일인 ${formatMonthDayOrFullDate(nextSubscription.next_charge_on)}부터 등록하신 카드로 결제돼요.`,
        });
    };

    const registerCardMutation = useMutation({
        mutationFn: ({authKey, customerKey, agreedTerms}) => ownerSubscriptionApi.registerCard({auth_key: authKey, customer_key: customerKey, ...agreedTerms}).then(response => response.data.data),
        onSuccess: async (nextSubscription, {isCharged}) => {
            await refreshSubscription();
            announceCard({subscription: nextSubscription, isCharged});
        },
        onError: refreshSubscription,
    });

    const payMutation = useMutation({
        mutationFn: (agreedTerms) => ownerSubscriptionApi.pay(agreedTerms).then(response => response.data.data),
        onSuccess: async (nextSubscription) => {
            await refreshSubscription();
            announceCard({subscription: nextSubscription, isCharged: true});
        },
        onError: refreshSubscription,
    });

    const undoCancelMutation = useMutation({
        mutationFn: () => ownerSubscriptionApi.undoCancel().then(response => response.data.data),
        onSuccess: async () => {
            await refreshSubscription();
            setCancelStep('undone');
        },
        onError: refreshSubscription,
    });

    // 토스페이먼츠 카드 등록창. 등록을 마치면 화면 전체가 돌아올 주소로 옮겨지고, 닫으면 USER_CANCEL 오류로 끝난다. 동의한 조건은 돌아와서 카드를 등록할 때 같이 보내게 주소에 싣는다
    const cardWindowMutation = useMutation({
        mutationFn: async (agreedTerms) => {
            const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_BILLING_CLIENT_KEY);

            await tossPayments.payment({customerKey: subscription.customer_key}).requestBillingAuth({
                method: 'CARD',
                successUrl: getCardReturnUrl({card_result: 'success', is_charged: isPaymentDue(subscription) ? 1 : 0, ...agreedTerms}),
                failUrl: getCardReturnUrl({card_result: 'fail'}),
            });
        },
        onError: (error) => {
            if (error.code !== TOSS_USER_CANCEL_CODE) showAlert({title: '카드 등록창을 열지 못했어요', description: error.message});
        },
    });

    const isChargeRequesting = registerCardMutation.isPending || payMutation.isPending;

    // 카드 등록창에서 돌아왔으면 인증 키를 한 번만 보낸다. 새로고침해도 다시 보내지 않고 인증 키가 주소에 남지 않게 주소에서 지운다
    useEffect(() => {
        if (cardReturn === null || isCardReturnHandledRef.current) return;
        isCardReturnHandledRef.current = true;

        if (cardReturn.isSuccess) registerCardMutation.mutate(cardReturn);
        else if (!TOSS_PAYMENT_CANCELED_CODES.includes(cardReturn.code)) showAlert({title: '카드를 등록하지 못했어요', description: cardReturn.message});

        router.replace(OWNER_BILLING_PATH, {scroll: false});
        // 돌아온 결과는 화면을 열 때 한 번만 처리한다
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cardReturn]);

    // 확인하던 결제가 끝나면 결과를 알리고, 이용할 수 있는지를 담은 센터 정보와 결제 내역을 다시 받는다
    // 결제를 요청하는 중에 다시 받은 값이 잠깐 확인 중이었던 것은 그 요청의 응답이 알리므로 여기서 알리지 않는다. 지점을 바꿔 값이 비면 처음 상태로 되돌린다
    useEffect(() => {
        const isConfirming = subscription !== undefined && subscription.has_confirming_payment === 1;
        const isConfirmed = wasConfirmingRef.current && subscription !== undefined && !isConfirming;
        wasConfirmingRef.current = isConfirming;

        if (!isConfirmed || isChargeRequesting) return;

        invalidateOwnerSubscription(queryClient);
        showAlert(subscription.failure_message === null ? getPaidAlert(subscription) : {title: '이용요금을 결제하지 못했어요', description: subscription.failure_message});
    }, [subscription, isChargeRequesting, queryClient]);

    // 결제 내역은 구독과 따로 받으므로 구독을 기다리지 않고 같이 그린다
    // 계약 조건이 있는 센터에 결제 버튼이 잠깐 보이지 않게 조건도 받은 뒤 그린다
    if (subscription === undefined || contract === undefined) {
        return (
            <div className={`${columnsClassName} ${className}`}>
                {isLoading || isContractLoading
                    ? <BillingCardSkeleton titleId={titleId}/>
                    : (
                        <div className="flex flex-col items-start gap-[12px]">
                            <EmptyNotice>이용요금을 불러오지 못했어요.</EmptyNotice>
                            <button type="button" onClick={() => { refetch(); refetchContract(); }} className={secondaryButtonClassName}>다시 시도</button>
                        </div>
                    )}
                <BillingPaymentBoard/>
            </div>
        );
    }

    // 결제할 이용요금이 없는 센터가 주소로 이 화면을 열면 OwnerUsageGuard 가 대시보드로 보낸다. 옮기는 동안 도입 문의 안내를 보여주지 않는다
    if (hasNoBilling(subscription)) return null;

    const {status} = subscription;
    const hasPrice = subscription.monthly_price !== null;
    const hasCard = subscription.card_number !== null;
    const isConfirming = subscription.has_confirming_payment === 1;
    const isEnabled = subscription.is_billing_enabled === 1;
    const isDue = isPaymentDue(subscription);
    const isCanceled = status === SubscriptionStatus.CANCEL_RESERVED;
    const isCancelable = subscription.is_exempt === 0 && (status === SubscriptionStatus.ACTIVE || status === SubscriptionStatus.PAST_DUE);
    const badge = getSubscriptionBadge(subscription);
    const canChangeCard = hasPrice && (hasCard || needsCard(subscription)) && !isCanceled;
    const latestPaidOn = latestPayment === undefined ? null : new Date(latestPayment.paid_at.replace(' ', 'T'));
    // 가장 최근 결제가 지난달 것이면 '이번 달' 이라고 하지 않는다
    const today = new Date();
    const billLabel = latestPaidOn !== null && latestPaidOn.getFullYear() === today.getFullYear() && latestPaidOn.getMonth() === today.getMonth() ? '이번 달' : '최근';
    // 공급가액과 부가세는 위에 보이는 그 결제의 값이다. 결제가 없으면 지금 계약 값이다. 환불한 결제는 환불 금액을 같이 보여 합계가 맞게 한다
    const supplyAmount = latestPayment === undefined ? subscription.monthly_price : latestPayment.supply_amount;
    const taxAmount = latestPayment === undefined ? subscription.tax_amount : latestPayment.tax_amount;
    const refundAmount = latestPayment?.status === SubscriptionPaymentStatus.REFUNDED ? latestPayment.refund_amount : null;
    const formatWonOrEmpty = amount => (amount === null || amount === undefined ? EMPTY_CELL_LABEL : `${formatNumber(amount)}원`);
    const notice = getNotice(subscription);
    const rows = getRows(subscription);
    const isBusy = isChargeRequesting || cardWindowMutation.isPending || undoCancelMutation.isPending || isConfirming;

    const needsAgreement = subscription.new_billing_day !== null;

    // 화면을 오래 열어둔 사이 금액이나 날짜가 바뀌었을 수 있어 지금 조건을 다시 받으며 띄운다
    const openTermsModal = ({isPayNow}) => {
        setTermsModal({isOpen: true, isPayNow});
        refetch();
    };

    const closeTermsModal = () => setTermsModal(previous => ({...previous, isOpen: false}));

    const openCardRegistration = () => {
        if (needsAgreement) openTermsModal({isPayNow: false});
        else cardWindowMutation.mutate({});
    };

    const payNow = () => {
        if (needsAgreement) openTermsModal({isPayNow: true});
        else payMutation.mutate({});
    };

    // 카드 등록창은 모달 위에 떠서, 등록창을 닫으면 다시 열 수 있게 모달을 그대로 둔다
    const submitTerms = (agreedTerms) => {
        if (!termsModal.isPayNow) {
            cardWindowMutation.mutate(agreedTerms);
            return;
        }

        closeTermsModal();
        payMutation.mutate(agreedTerms);
    };

    // 카드의 해지 신청 철회. 신청 직후 창의 철회는 방금 신청한 것이라 다시 묻지 않는다
    const confirmUndoCancel = async () => {
        const nextBillingOn = getNextBillingOn(subscription);
        const isConfirmed = await showConfirm({
            title: '해지 신청을 철회할까요?',
            description: `철회하시면 ${formatMonthDayOrFullDate(nextBillingOn)}에 이용요금 ${formatNumber(getChargeAmountOn(subscription, nextBillingOn))}원이 결제되고, 회원과 트레이너에게 계속 이용한다고 바로 안내돼요.${subscription.card_number === null ? ' 등록된 카드가 없어 철회한 뒤 카드를 등록해야 해요.' : ''}`,
            confirmLabel: '해지 신청 철회',
        });

        if (isConfirmed) undoCancelMutation.mutate();
    };

    // 모달은 카드 밖에 그린다. 카드 모양(settingsCardClassName)의 drop-shadow 는 CSS filter 라서 안에 그리면 화면에 고정해야 할 모달이 카드 기준으로 놓인다
    return (
        <>
            <div className={`${columnsClassName} ${className}`}>
                {contract ? <ContractCard contract={contract} centerName={center?.name} titleId={titleId}/> : (
                <section aria-labelledby={titleId} aria-busy={isChargeRequesting || isConfirming} className={`flex min-w-0 flex-col p-[24px] ${settingsCardClassName}`}>
                    <div className="flex items-start justify-between gap-[12px]">
                        <div className="min-w-0">
                            <div className="flex items-center gap-[6px]">
                                <h2 id={titleId} className={settingsCardTitleClassName}>센터 이용 요금</h2>
                                <InfoTip label="이용요금 안내" maxWidthClassName="max-w-[360px]">
                                    PROT를 이용하는 대가로 헬스장이 프로티에 내는 월 이용료예요. 회원이 헬스장에 결제하는 PT와 회원권 금액은 결제 내역 메뉴에서 조회하실 수 있어요.
                                </InfoTip>
                            </div>
                            {center !== undefined && <p className={`mt-[4px] truncate ${bodySmallClassName} ${secondaryTextClassName}`}>{center.name}의 구독 정보입니다.</p>}
                        </div>
                        {status === SubscriptionStatus.ACTIVE && subscription.is_exempt === 0
                            ? <span className={`flex h-[26px] flex-none items-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-8)] px-[10px] font-semibold ${captionClassName} ${brandTextClassName}`}>{badge.label}</span>
                            : <OwnerDotBadge label={badge.label} tone={badge.tone} className={`flex-none ${tableDotBadgeClassName}`} dotClassName={tableDotBadgeDotClassName}/>}
                    </div>

                    <div className={`mt-[16px] rounded-[14px] px-[18px] py-[14px] ${defaultNoticeToneClassName}`}>
                        <div className="flex items-center justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>{latestPaidOn === null ? '' : `${latestPaidOn.getFullYear()}년 ${latestPaidOn.getMonth() + 1}월 `}실결제액</p>
                                <p className={`mt-[2px] tabular-nums ${priceClassName}`}>{latestPayment === undefined ? EMPTY_CELL_LABEL : `${formatNumber(getPaidAmount(latestPayment))}원`}</p>
                            </div>
                            <button type="button" onClick={() => setIsBillOpen(true)} disabled={!hasPrice} aria-haspopup="dialog" className={secondaryButtonClassName}>청구서 보기</button>
                        </div>
                        <p className={`mt-[8px] break-keep tabular-nums ${captionClassName} ${secondaryTextClassName}`}>
                            월 정가 - / 계약 공급가액 {formatWonOrEmpty(supplyAmount)} + 부가세 {formatWonOrEmpty(taxAmount)}{refundAmount !== null && ` - 환불 ${formatNumber(refundAmount)}원`}
                        </p>
                        {/* 프로티가 이용 중에 금액을 바꾸면 30일 전에 문자로 알리고 여기에도 보여준다 (이용약관 제8조 5항). 해지를 신청한 센터는 더 결제되지 않아 뺀다 */}
                        {hasPrice && subscription.scheduled_price_on !== null && !isCanceled && (
                            <p className={`mt-[8px] font-semibold break-keep ${bodySmallClassName} ${primaryTextClassName}`}>
                                {formatMonthDayOrFullDate(subscription.scheduled_price_on)} 결제부터 월 {formatNumber(subscription.scheduled_monthly_price)}원(부가세 별도), 매월 {formatNumber(subscription.scheduled_charge_amount)}원 결제로 변경돼요.
                            </p>
                        )}
                    </div>

                    {/* 결제를 요청하는 동안에는 토스페이먼츠의 답을 기다린다고 알린다 (길면 1분 안팎 걸린다) */}
                    {isChargeRequesting ? (
                        <div role="status" className={`${noticeClassName} ${defaultNoticeToneClassName}`}>
                            <p>{registerCardMutation.isPending ? '카드를 등록하고 있어요.' : '이용요금을 결제하고 있어요.'} 끝날 때까지 화면을 닫지 말아주세요.</p>
                        </div>
                    ) : notice !== null && (
                        <div className={`${noticeClassName} ${notice.isFailed ? failedNoticeToneClassName : defaultNoticeToneClassName}`}>
                            {notice.lines.map(line => <p key={line}>{line}</p>)}
                        </div>
                    )}

                    <dl className="mt-[12px]">
                        {rows.map(row => <BillingRow key={row.label} label={row.label}>{row.value}</BillingRow>)}
                        {(!hasPrice || !isEnabled) && (
                            <>
                                <BillingRow label="이메일"><a href={`mailto:${PROT_EMAIL}`} className="underline underline-offset-2">{PROT_EMAIL}</a></BillingRow>
                                <BillingRow label="전화번호"><a href={`tel:${PROT_PHONE}`} className="underline underline-offset-2">{PROT_PHONE}</a></BillingRow>
                            </>
                        )}
                    </dl>

                    <div className={`mt-[16px] border-t pt-[16px] ${borderColorClassName}`}>
                        <h3 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>정기 결제 카드</h3>
                        <p className={`mt-[4px] break-keep ${captionClassName} ${secondaryTextClassName}`}>다른 카드로 변경하거나 결제 정보를 확인할 수 있습니다.</p>
                        {/* 상태에 따라 먼저 해야 하는 일 (시안에는 이용 중인 모습만 있다) */}
                        {hasPrice && isDue && (
                            <button type="button" onClick={hasCard ? payNow : openCardRegistration} disabled={isBusy || !isEnabled} aria-haspopup={!hasCard || needsAgreement ? 'dialog' : undefined} className={`mt-[14px] w-full ${primaryButtonClassName}`}>
                                {hasCard ? '지금 결제' : status === SubscriptionStatus.ENDED ? '카드 등록하고 다시 이용하기' : '카드 등록하고 결제하기'}
                            </button>
                        )}
                        {isCanceled && subscription.is_period_ended === 0 && (
                            <button type="button" onClick={confirmUndoCancel} disabled={isBusy} className={`mt-[14px] w-full ${primaryButtonClassName}`}>해지 신청 철회</button>
                        )}
                        <div className="mt-[14px] grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-[8px]">
                            <button type="button" onClick={openCardRegistration} disabled={!canChangeCard || isBusy || !isEnabled} aria-haspopup={needsAgreement ? 'dialog' : undefined} className={secondaryButtonClassName}>{hasCard ? '결제 수단 변경' : '카드 등록'}</button>
                            <button type="button" onClick={() => setCancelStep('ask')} disabled={!isCancelable || isBusy} aria-haspopup="dialog" className={secondaryButtonClassName}>구독 관리</button>
                        </div>
                    </div>
                </section>
                )}

                <BillingPaymentBoard/>
            </div>

            <CenterExportCard subscription={subscription} className="mt-[32px]"/>

            {hasPrice && needsAgreement && (
                <BillingTermsModal
                    isOpen={termsModal.isOpen}
                    onClose={closeTermsModal}
                    subscription={subscription}
                    isPayNow={termsModal.isPayNow}
                    onSubmit={submitTerms}
                    isSubmitting={cardWindowMutation.isPending}
                />
            )}
            <BillingCancelModal undoneSubscription={undoCancelMutation.data} step={cancelStep} onChangeStep={setCancelStep} subscription={subscription} centerName={center?.name} onUndo={() => undoCancelMutation.mutate()} isUndoing={undoCancelMutation.isPending}/>
            {/* 청구서. 월 정가, 할인 종료일, 정가 적용일은 서버에 없어 - 다 */}
            <BillingDialog
                isOpen={isBillOpen}
                onClose={() => setIsBillOpen(false)}
                title={`${billLabel} 결제 내역`}
                description={`${center?.name ?? ''}${latestPaidOn === null ? '' : ` / ${latestPaidOn.getFullYear()}년 ${latestPaidOn.getMonth() + 1}월`}`}
                box={(
                    <div className="mt-[14px] rounded-[12px] bg-[var(--prot-color-brand-primary-alpha-8)] px-[16px] py-[12px]">
                        <p className={`font-semibold ${captionClassName} ${brandTextClassName}`}>{billLabel} 실결제액</p>
                        <p className={`mt-[2px] font-extrabold tabular-nums text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${brandTextClassName}`}>{latestPayment === undefined ? EMPTY_CELL_LABEL : `${formatNumber(getPaidAmount(latestPayment))}원`}</p>
                    </div>
                )}
                rows={[
                    {label: '월 정가', value: EMPTY_CELL_LABEL},
                    {label: '계약 공급가액', value: formatWonOrEmpty(supplyAmount)},
                    {label: '부가세', value: formatWonOrEmpty(taxAmount)},
                    ...(refundAmount === null ? [] : [{label: '환불', value: `-${formatNumber(refundAmount)}원`}]),
                    null,
                    {label: '할인 종료일', value: EMPTY_CELL_LABEL},
                    {label: '정가 적용일', value: EMPTY_CELL_LABEL},
                ]}
            >
                <button type="button" onClick={() => setIsBillOpen(false)} className={billingDialogPrimaryClassName}>확인</button>
            </BillingDialog>
        </>
    );
}

/*
 * 지점별 계약 조건이 있는 센터의 카드. 할인 금액의 자동결제는 아직 없어 결제 버튼 없이 금액과 일정을 보여주고 동의를 받는다
 * 청구서 창은 Figma 구독 관리 / 계약 요금과 서비스 종료의 이번 달 결제 내역이다. 청구하지 않으므로 '실결제액' 대신 '계약 금액'이라고 한다
 */
function ContractCard({contract, centerName, titleId}) {
    const queryClient = useQueryClient();
    const [isBillOpen, setIsBillOpen] = useState(false);
    const isAgreed = contract.agreed_at !== null;
    const currentPhase = getContractPhase(contract);
    const shownPhase = currentPhase ?? contract.phases[0];
    const regularPhase = contract.phases.find(phase => phase.type === 'regular');
    // 지금 구간 다음에 처음 돈을 내는 구간
    const paidPhase = shownPhase.type === 'free' ? contract.phases.find(phase => phase.amount > 0) : regularPhase;
    const amountText = currentPhase === null ? EMPTY_CELL_LABEL : `${formatNumber(currentPhase.amount)}원`;
    const agreeMutation = useMutation({
        mutationFn: () => ownerSubscriptionApi.agreeContract({contract_id: contract.id}),
        onSettled: () => invalidateOwnerSubscription(queryClient),
    });

    const confirmAgreement = async () => {
        const isConfirmed = await showConfirm({
            title: '금액과 일정에 동의할까요?',
            description: contract.phases.map(phase => `${contractPhaseLabels[phase.type]} ${getPhaseText(phase)}`).join(', '),
            confirmLabel: '동의',
        });

        if (isConfirmed) agreeMutation.mutate();
    };

    // 청구서 창은 카드 밖에 그린다. 카드의 drop-shadow 안에서는 화면이 아니라 카드 기준으로 놓인다
    return (
        <>
            <section aria-labelledby={titleId} className={`flex min-w-0 flex-col p-[24px] ${settingsCardClassName}`}>
                <div className="flex items-start justify-between gap-[12px]">
                    <div className="min-w-0">
                        <h2 id={titleId} className={settingsCardTitleClassName}>센터 이용 요금</h2>
                        {centerName !== undefined && <p className={`mt-[4px] truncate ${bodySmallClassName} ${secondaryTextClassName}`}>{centerName}의 계약 조건입니다.</p>}
                    </div>
                    <OwnerDotBadge label={isAgreed ? '동의 완료' : '동의 필요'} tone={isAgreed ? badgeTones.success : badgeTones.warning} className={`flex-none ${tableDotBadgeClassName}`} dotClassName={tableDotBadgeDotClassName}/>
                </div>

                <div className={`mt-[16px] flex items-center justify-between gap-[12px] rounded-[14px] px-[18px] py-[14px] ${defaultNoticeToneClassName}`}>
                    <div className="min-w-0">
                        <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>이번 달 계약 금액 · {getPhaseStatusText(currentPhase)}</p>
                        <p className={`mt-[2px] tabular-nums ${priceClassName}`}>{amountText}</p>
                    </div>
                    <button type="button" onClick={() => setIsBillOpen(true)} aria-haspopup="dialog" className={secondaryButtonClassName}>청구서 보기</button>
                </div>

                <div className={`${noticeClassName} ${defaultNoticeToneClassName}`}>
                    <p>{isAgreed ? `${formatDate(contract.agreed_at, '.')}에 동의하셨어요.` : '아래 금액과 일정에 동의하기 전에는 청구하지 않아요.'}</p>
                    <p>자동 청구는 아직 시작되지 않아 지금은 결제되지 않아요.</p>
                </div>

                <dl className="mt-[12px]">
                    {contract.phases.map(phase => <BillingRow key={phase.type} label={contractPhaseLabels[phase.type]}>{getPhaseText(phase)}</BillingRow>)}
                    {contract.next_charge !== null && <BillingRow label="청구 예정">{formatDate(contract.next_charge.on, '.')} {formatNumber(contract.next_charge.amount)}원</BillingRow>}
                </dl>

                {!isAgreed && <button type="button" onClick={confirmAgreement} disabled={agreeMutation.isPending} className={`mt-[16px] w-full ${primaryButtonClassName}`}>금액과 일정에 동의하기</button>}
            </section>

            <BillingDialog
                isOpen={isBillOpen}
                onClose={() => setIsBillOpen(false)}
                title="이번 달 계약 내역"
                description={`${centerName ?? ''} / ${new Date().getFullYear()}년 ${new Date().getMonth() + 1}월`}
                box={(
                    <div className="mt-[14px] rounded-[12px] bg-[var(--prot-color-brand-primary-alpha-8)] px-[16px] py-[12px]">
                        <p className={`font-semibold ${captionClassName} ${brandTextClassName}`}>이번 달 계약 금액</p>
                        <p className={`mt-[2px] font-extrabold tabular-nums text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${brandTextClassName}`}>{amountText} · {getPhaseStatusText(currentPhase)}</p>
                    </div>
                )}
                rows={[
                    {label: '월 정가', value: `${formatNumber(contract.regular_supply_amount)}원`},
                    {label: '계약 공급가액', value: `${formatNumber(shownPhase.supply_amount)}원`},
                    {label: '부가세', value: `${formatNumber(shownPhase.tax_amount)}원`},
                    null,
                    {label: shownPhase.type === 'free' ? '무상 종료일' : '할인 종료일', value: shownPhase.type === 'regular' ? EMPTY_CELL_LABEL : formatDate(shownPhase.ended_on, '.')},
                    {label: shownPhase.type === 'free' ? '유료 전환일' : '정가 적용일', value: `${formatDate(paidPhase.started_on, '.')}부터 월 ${formatNumber(paidPhase.amount)}원`},
                ]}
            >
                <button type="button" onClick={() => setIsBillOpen(false)} className={billingDialogPrimaryClassName}>확인</button>
            </BillingDialog>
        </>
    );
}

// 이름과 값 한 줄. 값은 결제 실패 사유처럼 길 수 있어 줄을 바꾼다
function BillingRow({label, children}) {
    return (
        <div className={`flex min-h-[40px] items-center justify-between gap-[16px] py-[6px] ${bodySmallClassName}`}>
            <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
            <dd className={`min-w-0 text-right font-bold wrap-anywhere tabular-nums ${primaryTextClassName}`}>{children}</dd>
        </div>
    );
}

// 받기 전 카드. 이용 중인 센터의 배치(금액 상자, 값 세 줄, 버튼 한 줄)와 같은 크기다
function BillingCardSkeleton({titleId}) {
    return (
        <section aria-labelledby={titleId} aria-busy className={`p-[24px] ${settingsCardClassName}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 id={titleId} className={settingsCardTitleClassName}>센터 이용 요금</h2>
                <Skeleton className="h-[19.33px] w-[52px] flex-none rounded-[6px]"/>
            </div>
            <Skeleton className="mt-[16px] h-[88px] w-full rounded-[12px]"/>
            <div className="mt-[8px] flex flex-col">
                {Array.from({length: 3}, (_, index) => (
                    <div key={index} className="flex h-[40px] items-center"><Skeleton className="h-[14px] w-full rounded-[4px]"/></div>
                ))}
            </div>
            <Skeleton className="mt-[20px] h-[40px] w-[88px] rounded-[10px]"/>
        </section>
    );
}
