'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {formatWon} from "@/lib/util/utils";
import {
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
} from "@/components/owner/ownerClassNames";

export default function PaymentRefundModal({payment, isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const amountId = `${fieldId}-amount`;
    const queryClient = useQueryClient();
    const {control, reset} = useForm({defaultValues: {refundAmount: ''}});
    const refundAmount = Number(useWatch({control, name: 'refundAmount'}));

    useEffect(() => {
        if (isOpen && payment !== null) reset({refundAmount: String(payment.amount)});
    }, [isOpen, payment, reset]);

    const refundMutation = useMutation({
        mutationFn: () => ownerPaymentsApi.refund(payment.id, {refund_amount: refundAmount}),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'center-users']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
            ]);
            onClose();
        },
        onError: () => queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
    });
    const canRefund = payment !== null && refundAmount >= 1 && refundAmount <= payment.amount && !refundMutation.isPending;

    const closeModal = () => {
        if (!refundMutation.isPending) onClose();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>결제 환불</h2>
                <p className={modalDescriptionClassName}>
                    {payment === null ? '' : `${payment.center_user.name}님의 ${payment.product_name} 결제(${formatWon(payment.amount)})를 환불해요.`}
                </p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={amountId} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>환불 금액</label>
                <div className="mt-[4.29px]">
                    <OwnerPriceInput control={control} name="refundAmount" id={amountId}/>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={refundMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={() => refundMutation.mutate()} disabled={!canRefund} className={modalSaveButtonClassName}>
                    환불하기
                </button>
            </div>
        </CenterModal>
    );
}
