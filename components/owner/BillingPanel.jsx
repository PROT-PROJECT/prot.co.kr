'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {loadTossPayments} from "@tosspayments/tosspayments-sdk";
import EmptyNotice from "@/components/app/EmptyNotice";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import BillingCancelModal from "@/components/owner/BillingCancelModal";
import BillingPaymentBoard from "@/components/owner/BillingPaymentBoard";
import BillingTermsModal from "@/components/owner/BillingTermsModal";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {getCardText, getChargeAmountOn, getLastUsedOn, getNextBillingOn, getRetryGuide, getSubscriptionBadge, hasNoBilling, isPaymentDue} from "@/components/owner/ownerBilling";
import useOwnerSubscriptionQuery, {invalidateOwnerSubscription} from "@/hooks/useOwnerSubscriptionQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {FormatSubscriptionEndReason} from "@/enums/types";
import {OWNER_BILLING_PATH, PROT_EMAIL, PROT_PHONE, TOSS_PAYMENT_CANCELED_CODES, TOSS_USER_CANCEL_CODE} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatDate, formatDateRange, formatMonthDayOrFullDate, formatNumber, getHrefWithSearchParams} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardClassName,
    settingsCardTitleClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
} from "@/components/owner/ownerClassNames";

const buttonClassName = `flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName}`;

const primaryButtonClassName = `${buttonClassName} border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const secondaryButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const priceClassName = `font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const noticeClassName = `mt-[16px] flex flex-col gap-[4px] rounded-[12px] px-[14px] py-[12px] break-keep ${bodySmallClassName} ${primaryTextClassName}`;
const defaultNoticeToneClassName = 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';
const failedNoticeToneClassName = 'bg-[var(--prot-color-supporting-fff8f7)] dark:bg-[var(--prot-dark-brand-tint)]';

const rowsClassName = `mt-[16px] grid grid-cols-[auto_minmax(0,1fr)] gap-x-[24px] gap-y-[8px] ${bodySmallClassName}`;

const getCardReturnUrl = (params) => `${location.origin}${getHrefWithSearchParams(OWNER_BILLING_PATH, params)}`;

const getEndedText = (subscription) => `${FormatSubscriptionEndReason[subscription.end_reason]}로 ${formatMonthDayOrFullDate(getLastUsedOn(subscription))}에 이용이 종료됐어요.`;

const rejectedCardNotice = '이용요금을 결제하지 못했어요. 카드를 변경하시면 변경하신 카드로 바로 결제돼요.';

const getNotice = (subscription) => {
    if (subscription.has_confirming_payment === 1) {
        return {isFailed: false, lines: ['결제 결과를 확인하고 있어요. 확인이 끝나면 이 화면에 바로 표시돼요.']};
    }

    if (subscription.monthly_price !== null && subscription.is_billing_enabled === 0) {
        return {isFailed: false, lines: [...(subscription.status === SubscriptionStatus.ENDED ? [getEndedText(subscription)] : []), '지금은 카드를 등록하거나 결제하실 수 없어요. 프로티에 문의해주세요.']};
    }

    const isRejected = subscription.card_number !== null && subscription.failure_message !== null;

    if (subscription.status === SubscriptionStatus.PAST_DUE) {
        return {isFailed: true, lines: [`이용요금이 결제되지 않았어요. ${getRetryGuide(subscription)}`, '지금 결제하시거나 카드를 변경하시면 바로 결제되고 계속 이용하실 수 있어요.']};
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

    return null;
};

const getRows = (subscription) => {
    const {status} = subscription;
    const isEnded = status === SubscriptionStatus.ENDED;
    const formatRowDate = date => formatDate(date, '.');

    return [
        {label: '이용 기간', value: subscription.period_started_on === null ? null : formatDateRange(subscription.period_started_on, subscription.period_ended_on, '.')},
        {label: '다음 결제일', value: status === SubscriptionStatus.ACTIVE ? formatRowDate(subscription.next_charge_on) : null},
        {label: '결제 실패 사유', value: isPaymentDue(subscription) ? subscription.failure_message : null},
        {label: '다음 재시도일', value: status === SubscriptionStatus.PAST_DUE ? formatRowDate(subscription.next_charge_on) : null},
        {label: '이용 종료일', value: status === SubscriptionStatus.CANCEL_RESERVED ? formatRowDate(subscription.period_ended_on) : null},
        {label: '이용 종료일', value: isEnded ? formatRowDate(getLastUsedOn(subscription)) : null},
        {label: '종료 사유', value: isEnded ? FormatSubscriptionEndReason[subscription.end_reason] : null},
        {label: '결제 카드', value: subscription.card_number === null ? null : getCardText(subscription)},
    ].filter(row => row.value !== null);
};

const getPaidAlert = (subscription) => ({
    title: '이용요금을 결제했어요',
    description: `${formatMonthDayOrFullDate(subscription.period_ended_on)}까지 이용하실 수 있고 다음 결제일은 ${formatMonthDayOrFullDate(subscription.next_charge_on)}이에요.`,
});

export default function BillingPanel({cardReturn, className = ''}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const titleId = useId();
    const {data: subscription, isLoading, refetch} = useOwnerSubscriptionQuery();
    const [termsModal, setTermsModal] = useState({isOpen: false, isPayNow: false});
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const isCardReturnHandledRef = useRef(false);
    const wasConfirmingRef = useRef(false);

    const refreshSubscription = () => invalidateOwnerSubscription(queryClient);

    const announceCard = ({subscription: nextSubscription, isCharged}) => {
        if (nextSubscription.has_confirming_payment === 1) return;

        showAlert(isCharged ? getPaidAlert(nextSubscription) : {
            title: '결제 카드를 변경했어요',
            description: `다음 결제일인 ${formatMonthDayOrFullDate(nextSubscription.next_charge_on)}부터 변경하신 카드로 결제돼요.`,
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
        onSuccess: async (nextSubscription) => {
            await refreshSubscription();
            showAlert({title: '해지를 취소했어요', description: `다음 결제일은 ${formatMonthDayOrFullDate(nextSubscription.next_charge_on)}이에요. 회원과 트레이너에게 계속 이용한다고 안내했어요.`});
        },
        onError: refreshSubscription,
    });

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

    useEffect(() => {
        if (cardReturn === null || isCardReturnHandledRef.current) return;
        isCardReturnHandledRef.current = true;

        if (cardReturn.isSuccess) registerCardMutation.mutate(cardReturn);
        else if (!TOSS_PAYMENT_CANCELED_CODES.includes(cardReturn.code)) showAlert({title: '카드를 등록하지 못했어요', description: cardReturn.message});

        router.replace(OWNER_BILLING_PATH, {scroll: false});
    }, [cardReturn]);

    useEffect(() => {
        const isConfirming = subscription !== undefined && subscription.has_confirming_payment === 1;
        const isConfirmed = wasConfirmingRef.current && subscription !== undefined && !isConfirming;
        wasConfirmingRef.current = isConfirming;

        if (!isConfirmed || isChargeRequesting) return;

        invalidateOwnerSubscription(queryClient);
        showAlert(subscription.failure_message === null ? getPaidAlert(subscription) : {title: '이용요금을 결제하지 못했어요', description: subscription.failure_message});
    }, [subscription, isChargeRequesting, queryClient]);

    if (subscription === undefined) {
        return (
            <>
                {isLoading
                    ? <BillingCardSkeleton titleId={titleId} className={className}/>
                    : <EmptyNotice className={className}>이용요금을 불러오지 못했어요. 화면을 새로고침해주세요.</EmptyNotice>}
                <BillingPaymentBoard className="mt-[32px]"/>
            </>
        );
    }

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
    const notice = getNotice(subscription);
    const rows = getRows(subscription);
    const isBusy = isChargeRequesting || cardWindowMutation.isPending || undoCancelMutation.isPending || isConfirming;

    const needsAgreement = subscription.new_billing_day !== null;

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

    const submitTerms = (agreedTerms) => {
        if (!termsModal.isPayNow) {
            cardWindowMutation.mutate(agreedTerms);
            return;
        }

        closeTermsModal();
        payMutation.mutate(agreedTerms);
    };

    const undoCancel = async () => {
        const nextBillingOn = getNextBillingOn(subscription);
        const isConfirmed = await showConfirm({
            title: '해지를 취소할까요?',
            description: `취소하시면 ${formatMonthDayOrFullDate(nextBillingOn)}에 이용요금 ${formatNumber(getChargeAmountOn(subscription, nextBillingOn))}원이 결제되고, 회원과 트레이너에게 계속 이용한다고 바로 안내돼요.`,
            confirmLabel: '해지 취소',
        });

        if (isConfirmed) undoCancelMutation.mutate();
    };

    return (
        <>
            <section aria-labelledby={titleId} aria-busy={isChargeRequesting || isConfirming} className={`p-[24px] ${settingsCardClassName} ${className}`}>
                <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex items-center gap-[6px]">
                        <h2 id={titleId} className={settingsCardTitleClassName}>이용요금</h2>
                        <InfoTip label="이용요금 안내" maxWidthClassName="max-w-[360px]">
                            PROT를 이용하는 대가로 헬스장이 프로티에 내는 월 이용료예요. 회원이 헬스장에 결제하는 PT와 회원권 금액은 결제 내역 메뉴에서 조회하실 수 있어요.
                        </InfoTip>
                    </div>
                    <OwnerDotBadge label={badge.label} tone={badge.tone} className={`flex-none ${tableDotBadgeClassName}`} dotClassName={tableDotBadgeDotClassName}/>
                </div>

                {hasPrice && (
                    <>
                        <p className={`mt-[12px] ${priceClassName}`}>
                            월 {formatNumber(subscription.monthly_price)}원 <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>(부가세 별도)</span>
                        </p>
                        {!isCanceled && <p className={`mt-[2px] font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>매월 {formatNumber(subscription.charge_amount)}원 결제</p>}
                        {subscription.scheduled_price_on !== null && !isCanceled && (
                            <p className={`mt-[8px] font-semibold break-keep ${bodySmallClassName} ${primaryTextClassName}`}>
                                {formatMonthDayOrFullDate(subscription.scheduled_price_on)} 결제부터 월 {formatNumber(subscription.scheduled_monthly_price)}원(부가세 별도), 매월 {formatNumber(subscription.scheduled_charge_amount)}원 결제로 변경돼요.
                            </p>
                        )}
                    </>
                )}

                {isChargeRequesting ? (
                    <div role="status" className={`${noticeClassName} ${defaultNoticeToneClassName}`}>
                        <p>{registerCardMutation.isPending ? '카드를 등록하고 있어요.' : '이용요금을 결제하고 있어요.'} 끝날 때까지 화면을 닫지 말아주세요.</p>
                    </div>
                ) : notice !== null && (
                    <div className={`${noticeClassName} ${notice.isFailed ? failedNoticeToneClassName : defaultNoticeToneClassName}`}>
                        {notice.lines.map(line => <p key={line}>{line}</p>)}
                    </div>
                )}

                {rows.length > 0 && (
                    <dl className={rowsClassName}>
                        {rows.map(row => <BillingRow key={row.label} label={row.label}>{row.value}</BillingRow>)}
                    </dl>
                )}

                {(!hasPrice || !isEnabled) && (
                    <dl className={rowsClassName}>
                        <BillingRow label="이메일"><a href={`mailto:${PROT_EMAIL}`} className="underline underline-offset-2">{PROT_EMAIL}</a></BillingRow>
                        <BillingRow label="전화번호"><a href={`tel:${PROT_PHONE}`} className="underline underline-offset-2">{PROT_PHONE}</a></BillingRow>
                    </dl>
                )}

                {(hasPrice || isCancelable || isCanceled) && (
                    <div className="mt-[20px] flex flex-wrap gap-[8px]">
                        {hasPrice && isDue && hasCard && (
                            <button type="button" onClick={payNow} disabled={isBusy || !isEnabled} aria-haspopup={needsAgreement ? 'dialog' : undefined} className={primaryButtonClassName}>지금 결제</button>
                        )}
                        {hasPrice && isDue && !hasCard && (
                            <button type="button" onClick={openCardRegistration} disabled={isBusy || !isEnabled} aria-haspopup="dialog" className={primaryButtonClassName}>
                                {status === SubscriptionStatus.ENDED ? '카드 등록하고 다시 이용하기' : '카드 등록하고 결제하기'}
                            </button>
                        )}
                        {hasPrice && hasCard && !isCanceled && (
                            <button type="button" onClick={openCardRegistration} disabled={isBusy || !isEnabled} aria-haspopup={needsAgreement ? 'dialog' : undefined} className={secondaryButtonClassName}>카드 변경</button>
                        )}
                        {isCanceled && subscription.is_period_ended === 0 && (
                            <button type="button" onClick={undoCancel} disabled={isBusy} className={primaryButtonClassName}>해지 취소</button>
                        )}
                        {isCancelable && (
                            <button type="button" onClick={() => setIsCancelModalOpen(true)} disabled={isBusy} aria-haspopup="dialog" className={`ml-auto ${secondaryButtonClassName}`}>해지 신청</button>
                        )}
                    </div>
                )}
            </section>

            <BillingPaymentBoard className="mt-[32px]"/>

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
            <BillingCancelModal isOpen={isCancelModalOpen} onClose={() => setIsCancelModalOpen(false)} subscription={subscription}/>
        </>
    );
}

function BillingRow({label, children}) {
    return (
        <>
            <dt className={`whitespace-nowrap ${secondaryTextClassName}`}>{label}</dt>
            <dd className={`min-w-0 font-semibold wrap-anywhere tabular-nums ${primaryTextClassName}`}>{children}</dd>
        </>
    );
}

function BillingCardSkeleton({titleId, className}) {
    return (
        <section aria-labelledby={titleId} aria-busy className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 id={titleId} className={settingsCardTitleClassName}>이용요금</h2>
                <Skeleton className="h-[19.33px] w-[52px] flex-none rounded-[6px]"/>
            </div>
            <div className="mt-[12px] flex h-[var(--prot-titlesmall-lineheight)] items-center"><Skeleton className="h-[70%] w-[200px] rounded-[4px]"/></div>
            <div className="mt-[2px] flex h-[var(--prot-bodysmall-lineheight)] items-center"><Skeleton className="h-[70%] w-[140px] rounded-[4px]"/></div>
            <div className="mt-[16px] flex flex-col gap-[8px]">
                {Array.from({length: 3}, (_, index) => (
                    <div key={index} className="flex h-[var(--prot-bodysmall-lineheight)] items-center"><Skeleton className="h-[70%] w-[260px] rounded-[4px]"/></div>
                ))}
            </div>
            <Skeleton className="mt-[20px] h-[40px] w-[88px] rounded-[10px]"/>
        </section>
    );
}
