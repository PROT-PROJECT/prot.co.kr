'use client';

import {useId} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {invalidateOwnerSubscription} from "@/hooks/useOwnerSubscriptionQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {formatDate, formatMonthDayOrFullDate, formatNumber} from "@/lib/util/utils";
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

export default function BillingCancelModal({isOpen, onClose, subscription}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const endsImmediately = subscription.is_period_ended === 1;

    const cancelMutation = useMutation({
        mutationFn: () => ownerSubscriptionApi.cancel().then(response => response.data.data),
        onSuccess: async (nextSubscription) => {
            onClose();
            await invalidateOwnerSubscription(queryClient);
            showAlert({
                title: '해지를 신청했어요',
                description: nextSubscription.status === SubscriptionStatus.CANCEL_RESERVED
                    ? `${formatMonthDayOrFullDate(nextSubscription.period_ended_on)}까지 이용하실 수 있어요. 회원과 트레이너에게 이용 종료일을 안내했어요.`
                    : '이용이 종료됐어요. 회원과 트레이너에게 이용 종료를 안내했어요.',
            });
        },
        onError: () => invalidateOwnerSubscription(queryClient),
    });

    const closeModal = () => {
        if (!cancelMutation.isPending) onClose();
    };

    const rows = [
        {label: '이용 종료일', value: endsImmediately || subscription.period_ended_on === null ? '신청하시는 즉시' : formatDate(subscription.period_ended_on, '.')},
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
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>해지 신청</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>
                    {endsImmediately
                        ? '결제한 이용 기간이 지나서 신청하시는 즉시 이용이 종료되고 더 이상 결제되지 않아요.'
                        : '이미 결제한 기간의 마지막 날까지 이용하시고 다음 결제일부터 결제되지 않아요.'}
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
                    <li>남은 기간의 이용요금은 자동으로 환불되지 않아요. 환불이 필요하시면 프로티({PROT_EMAIL}, {PROT_PHONE})에 문의해주세요.</li>
                </ul>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={cancelMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>닫기</button>
                <button type="button" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className={modalSaveButtonClassName}>해지 신청</button>
            </div>
        </CenterModal>
    );
}
