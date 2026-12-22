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

// 결제 환불 모달. 결제 표 비고 칸 메뉴(PaymentReceiptMenu)의 환불하기로 띄운다 (설계 10 화면별 API 121, 00 정해야 할 것 5 의 메뉴에 더할 항목)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
//   모양은 상담 반려 모달(ConsultationRejectModal)처럼 회원권 추가 모달의 틀, 제목 줄, 칸 이름, 버튼 띠를 쓴다. 금액 칸은 판매 가격 칸(OwnerPriceInput)이다
// 환불 금액은 결제 금액으로 시작하고, 1원 이상 결제 금액 이하로 고쳐 부분 환불할 수 있다 (정해야할것 10-B2). 범위를 벗어나면 환불하기를 누를 수 없다
// 환불하기: PATCH /api/owner/payments/{payment}/refund (refund_amount). 이미 환불한 결제는 서버 문구가 알림으로 뜨고 모달에 머문다
//   환불하면 결제 표, 숫자 카드와 회원 상태가 바뀌는 회원 관리(회원 표, 숫자 카드), 대시보드를 다시 받고 닫는다. 환불하는 동안은 닫지 않는다
//   다른 곳에서 먼저 환불해 거절되면 결제 표를 다시 받는다 (모달은 열린 채로 둔다)
// 회원앱에서 토스페이먼츠로 받은 결제는 서버가 환불로 남긴 뒤 그 금액으로 토스 결제를 취소한다. 토스 취소가 실패하면 환불되지 않고 토스 문구가 알림으로 뜬다 (사용자 지시 11-30)

// payment: 환불할 결제 (결제 표 행. 처음 열기 전이면 null), isOpen: 열림, onClose: 닫기
export default function PaymentRefundModal({payment, isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const amountId = `${fieldId}-amount`;
    const queryClient = useQueryClient();
    const {control, reset} = useForm({defaultValues: {refundAmount: ''}});
    const refundAmount = Number(useWatch({control, name: 'refundAmount'}));

    // 열 때마다 환불 금액을 결제 금액으로 되돌린다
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
        // 다른 곳에서 먼저 환불해 거절되면(이미 환불한 결제) 알림 뒤 표를 다시 받아 환불한 결제로 바꾼다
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
            {/* 회원권 모달 제목 줄(77.324px). 안내 문구가 줄을 바꾸면 늘어나도록 높이 대신 아래 여백을 둔다 */}
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>결제 환불</h2>
                <p className={modalDescriptionClassName}>
                    {payment === null ? '' : `${payment.center_user.name}님의 ${payment.product_name} 결제(${formatWon(payment.amount)})를 환불해요.`}
                </p>
            </div>

            {/* 결제 환불 화면은 Figma 에 없어 회원권 추가 모달 모양으로 만들었다. 환불 금액은 결제 금액으로 시작하고 고쳐서 부분 환불할 수 있다. 화면 모양을 이대로 정했다 (사용자 지시 12-01). 환불 금액을 누가 정하는지는 정해야할것 10-B2 에 남는다 */}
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
