'use client';

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import BillingDialog, {billingDialogPrimaryClassName, billingDialogSecondaryClassName} from "@/components/owner/BillingDialog";
import {AFTER_END_DAYS} from "@/components/owner/CenterExportCard";
import {invalidateOwnerSubscription} from "@/hooks/useOwnerSubscriptionQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {getChargeAmountOn} from "@/components/owner/ownerBilling";
import {addDays, formatDate, formatMonthDayOrFullDate, formatNumber} from "@/lib/util/utils";

// 해지 신청, 해지 예약, 철회 완료 창. 요금 결제의 구독 관리와 해지 신청 철회로 띄운다 (BillingPanel, 고객 답 12-14). 모습은 Figma 구독 관리 / 계약 요금과 서비스 종료다
//   신청 창: 지점, 마지막 이용일, 자료를 내려받을 수 있는 마감. 누르면 POST /api/owner/subscription/cancel
//     접수하면 서버가 회원과 트레이너에게 바로 안내하고, 이용이 끝나면 응답하지 않은 PT 예약 신청을 반려하고 앱에서 받은 결제를 전액 환불해서 그 두 가지는 안내 상자에 적는다
//   결제한 기간이 남은 센터는 그 마지막 날까지 이용하고, 기간이 지난 센터(결제일 아침, 다시 결제하는 중)는 신청하는 즉시 이용이 끝난다 (is_period_ended)

// step: 'ask' | 'requested' | 'undone' | null(닫힘), onChangeStep: 창 바꾸기와 닫기, onUndo: 해지 신청 철회, centerName: 지금 센터 이름 (받기 전이면 undefined)
// subscription: 지금 센터의 구독 (GET /api/owner/subscription). 닫는 전환이 끊기지 않게 해지할 수 없는 상태에도 그려두어서, 첫 결제 전이면 이용 기간이 null 이다
export default function BillingCancelModal({step, onChangeStep, subscription, centerName, onUndo, isUndoing, undoneSubscription}) {
    const queryClient = useQueryClient();
    // 닫히는 동안에도 마지막 창 내용이 남게 한다
    const [shownStep, setShownStep] = useState('ask');
    if (step !== null && step !== shownStep) setShownStep(step);

    const cancelMutation = useMutation({
        mutationFn: () => ownerSubscriptionApi.cancel().then(response => response.data.data),
        onSuccess: async () => {
            await invalidateOwnerSubscription(queryClient);
            onChangeStep('requested');
        },
        onError: () => invalidateOwnerSubscription(queryClient),
    });

    const isOpen = step !== null;
    const close = () => {
        if (!cancelMutation.isPending && !isUndoing) onChangeStep(null);
    };
    const center = centerName ?? '지금 지점';

    // 완료 창은 다시 받은 구독이 아니라 그 요청의 응답을 보여준다. 재조회가 늦거나 실패해도 맞게 나온다
    if (shownStep === 'undone') {
        const undone = undoneSubscription ?? subscription;
        const nextAmount = getChargeAmountOn(undone, undone.next_charge_on);

        return (
            <BillingDialog
                isOpen={isOpen}
                onClose={close}
                title="구독을 계속 이용할 수 있어요"
                description={`${center}의 해지 신청을 철회했어요.`}
                rows={[
                    {label: '다음 결제일', value: undone.next_charge_on === null ? '-' : formatDate(undone.next_charge_on, '.')},
                    {label: '실결제액', value: nextAmount === null ? '-' : `${formatNumber(nextAmount)}원`},
                ]}
                note={<p>회원과 트레이너에게도 서비스가 계속된다고 안내했어요.{undone.card_number === null && ' 등록된 카드가 없어 다음 결제일 전에 카드를 등록해야 해요.'}</p>}
            >
                <button type="button" onClick={close} className={billingDialogPrimaryClassName}>구독 내역 보기</button>
            </BillingDialog>
        );
    }

    if (shownStep === 'requested') {
        const requested = cancelMutation.data ?? subscription;
        const isReserved = requested.status === SubscriptionStatus.CANCEL_RESERVED;

        return (
            <BillingDialog
                isOpen={isOpen}
                onClose={close}
                title="해지 신청을 받았어요"
                description={isReserved ? `${center}은 ${formatMonthDayOrFullDate(requested.period_ended_on)}까지 이용할 수 있어요.` : `${center}의 이용이 종료됐어요.`}
                rows={[
                    {label: '구독 상태', value: isReserved ? '해지 예약' : '이용 종료', isAccent: true},
                    {label: '다음 결제', value: '청구 중단'},
                ]}
                note={<p>{isReserved ? '이용이 끝나기 전까지는 해지 신청을 철회할 수 있어요.' : '회원과 트레이너에게 이용 종료를 안내했어요.'}</p>}
            >
                <button type="button" onClick={close} disabled={isUndoing} className={billingDialogSecondaryClassName}>닫기</button>
                {isReserved && requested.is_period_ended === 0 && (
                    <button type="button" onClick={onUndo} disabled={isUndoing} className={billingDialogPrimaryClassName}>해지 신청 철회</button>
                )}
            </BillingDialog>
        );
    }

    // 바로 끝나는 해지의 마지막 이용일은 오늘이다
    const endsNow = subscription.is_period_ended === 1 || subscription.period_ended_on === null;
    const lastUsedOn = endsNow ? formatDate(new Date()) : subscription.period_ended_on;

    return (
        <BillingDialog
            isOpen={isOpen}
            onClose={close}
            title={`${centerName === undefined ? '' : `${centerName} `}구독을 해지할까요?`}
            description={endsNow
                ? '결제한 이용 기간이 지나서 신청하시는 즉시 이용이 종료되고 더 이상 결제되지 않아요.'
                : '선택한 지점의 다음 결제부터 청구가 중단돼요. 다른 지점은 계속 이용할 수 있어요.'}
            rows={[
                {label: '해지할 지점', value: center},
                {label: '마지막 이용일', value: endsNow ? '신청하시는 즉시' : formatDate(lastUsedOn, '.')},
                {label: '자료 다운로드 마감', value: formatDate(addDays(lastUsedOn, AFTER_END_DAYS), '.')},
            ]}
            note={(
                <>
                    <p>해지를 신청해도 남은 기간의 이용료는 자동 환불되지 않아요.</p>
                    <p>신청하면 회원 {formatNumber(subscription.user_count)}명, 트레이너 {formatNumber(subscription.trainer_count)}명에게 이용 종료가 바로 안내돼요.</p>
                    {subscription.pending_booking_count > 0 && (
                        <p>응답하지 않은 PT 예약 신청 {formatNumber(subscription.pending_booking_count)}건은 이용이 끝날 때까지 답하지 않으면 반려되고 앱에서 받은 결제는 전액 환불돼요.</p>
                    )}
                </>
            )}
        >
            <button type="button" onClick={close} disabled={cancelMutation.isPending} className={billingDialogSecondaryClassName}>계속 이용</button>
            <button type="button" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className={billingDialogPrimaryClassName}>해지 신청</button>
        </BillingDialog>
    );
}
