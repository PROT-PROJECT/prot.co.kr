'use client';

import {useId} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {AFTER_END_DAYS} from "@/components/owner/CenterExportCard";
import {invalidateOwnerSubscription} from "@/hooks/useOwnerSubscriptionQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {addDays, formatDate, formatMonthDayOrFullDate, formatNumber} from "@/lib/util/utils";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 해지 신청 모달. 요금 결제의 해지 신청으로 띄운다 (BillingPanel, 고객 답 12-14). 모습은 Figma 구독 관리 / 계약 요금과 서비스 종료의 해지 창이다
// 지점, 마지막 이용일, 자료를 내려받을 수 있는 마감, 안내를 받을 회원과 트레이너 수, 응답하지 않은 PT 예약 신청 수를 보여준 뒤 POST /api/owner/subscription/cancel 로 접수한다
//   결제한 기간이 남은 센터는 그 마지막 날까지 이용하고, 기간이 지난 센터(결제일 아침, 다시 결제하는 중)는 신청하는 즉시 이용이 끝난다 (is_period_ended)
//   접수하면 서버가 회원과 트레이너에게 바로 이용 종료일과 센터 정보 삭제 예정을 안내한다. 이용이 끝나면 응답하지 않은 PT 예약 신청을 반려하고 앱에서 받은 결제를 전액 환불한다
// centerName: 지금 센터 이름 (받기 전이면 undefined), onUndo: 접수 직후의 철회 (접수 응답 구독을 넘긴다)
// subscription: 지금 센터의 구독 (GET /api/owner/subscription). 닫는 전환이 끊기지 않게 해지할 수 없는 상태에도 그려두어서, 첫 결제 전이면 이용 기간이 null 이다
export default function BillingCancelModal({isOpen, onClose, subscription, centerName, onUndo}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const endsImmediately = subscription.is_period_ended === 1;

    const cancelMutation = useMutation({
        mutationFn: () => ownerSubscriptionApi.cancel().then(response => response.data.data),
        onSuccess: async (nextSubscription) => {
            onClose();
            await invalidateOwnerSubscription(queryClient);
            if (nextSubscription.status !== SubscriptionStatus.CANCEL_RESERVED) {
                showAlert({title: '해지 신청을 받았어요', description: '이용이 종료됐어요. 회원과 트레이너에게 이용 종료를 안내했어요.'});
                return;
            }
            const isUndo = await showConfirm({
                title: '해지 신청을 받았어요',
                description: `${formatMonthDayOrFullDate(nextSubscription.period_ended_on)}까지 이용하실 수 있어요. 회원과 트레이너에게 이용 종료일을 안내했어요.`,
                confirmLabel: '해지 신청 철회',
                cancelLabel: '닫기',
            });
            if (isUndo) onUndo(nextSubscription);
        },
        onError: () => invalidateOwnerSubscription(queryClient),
    });

    const closeModal = () => {
        if (!cancelMutation.isPending) onClose();
    };

    // 바로 끝나는 해지의 마지막 이용일은 오늘이다
    const endsNow = endsImmediately || subscription.period_ended_on === null;
    const lastUsedOn = endsNow ? formatDate(new Date()) : subscription.period_ended_on;
    const rows = [
        {label: '해지할 지점', value: centerName ?? '지금 지점'},
        {label: '마지막 이용일', value: endsNow ? '신청하시는 즉시' : formatDate(lastUsedOn, '.')},
        {label: '자료 다운로드 마감', value: formatDate(addDays(lastUsedOn, AFTER_END_DAYS), '.')},
        {label: '안내를 받는 사람', value: `회원 ${formatNumber(subscription.user_count)}명, 트레이너 ${formatNumber(subscription.trainer_count)}명`},
        {label: '응답하지 않은 PT 예약 신청', value: `${formatNumber(subscription.pending_booking_count)}건`},
    ];

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`break-keep ${dialogTitleClassName}`}>{centerName === undefined ? '' : `${centerName} `}구독을 해지할까요?</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>
                    {endsImmediately
                        ? '결제한 이용 기간이 지나서 신청하시는 즉시 이용이 종료되고 더 이상 결제되지 않아요.'
                        : '선택한 지점의 다음 결제부터 청구가 중단돼요. 다른 지점은 계속 이용할 수 있어요.'}
                </p>
            </div>

            <div className="pt-[8px] pr-[23.81px] pl-[24.02px]">
                <dl>
                    {rows.map(row => (
                        <div key={row.label} className={modalInfoRowClassName}>
                            <dt className={`flex-none ${secondaryTextClassName}`}>{row.label}</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere tabular-nums ${primaryTextClassName}`}>{row.value}</dd>
                        </div>
                    ))}
                </dl>
                <ul className={`mt-[10px] flex list-disc flex-col gap-[6px] pl-[18px] font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                    <li>신청하시면 회원과 트레이너에게 이용 종료일과 헬스장 관련 정보의 삭제 예정을 바로 안내해요.</li>
                    <li>이용이 종료되면 회원과 트레이너도 이 헬스장을 앱에서 이용할 수 없어요.</li>
                    {subscription.pending_booking_count > 0 && (
                        <li>이용이 종료될 때까지 응답하지 않은 PT 예약 신청은 반려되고, 회원이 앱에서 결제한 금액은 전액 환불돼요.</li>
                    )}
                </ul>
                <p className={`mt-[12px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[14px] py-[10px] break-keep ${bodySmallClassName} ${primaryTextClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                    해지를 신청해도 남은 기간의 이용료는 자동 환불되지 않아요. 환불이 필요하시면 프로티({PROT_EMAIL}, {PROT_PHONE})에 문의해주세요.
                </p>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={cancelMutation.isPending} className={`${modalCancelButtonClassName} !w-auto px-[14px] disabled:cursor-default`}>계속 이용</button>
                <button type="button" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className={modalSaveButtonClassName}>해지 신청</button>
            </div>
        </CenterModal>
    );
}
