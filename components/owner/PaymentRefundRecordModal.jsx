'use client';

import {useEffect, useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCentersQuery from "@/hooks/useOwnerCentersQuery";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {formatDateTime, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 해지·환불 진행 기록 (수정 요청서 11: 접수, 검토, 공제 근거 이력). 피그마 시안이 없어 회원권 추가 모달 모양을 따른 예비 화면이다
// 금액을 계산하거나 결제를 바꾸지 않고 기록만 쌓는다. 환불 처리는 '환불하기'가 한다
export const refundRecordStatusLabels = {RECEIVED: '접수', REVIEWING: '검토 중', DONE: '처리 완료', REJECTED: '환불 불가'};

const memoMaxLength = 1000;

export default function PaymentRefundRecordModal({payment, isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const [status, setStatus] = useState('RECEIVED');
    const [usedCenterId, setUsedCenterId] = useState('');
    const [memo, setMemo] = useState('');
    const {data: center} = useOwnerCenterQuery();
    const centersQuery = useOwnerCentersQuery({enabled: isOpen});
    const paymentId = payment === null ? null : payment.id;

    const recordsQuery = useQuery({
        queryKey: ['owner', 'payments', paymentId, 'refund-records'],
        queryFn: () => ownerPaymentsApi.refundRecords(paymentId).then(response => response.data.data),
        enabled: isOpen && paymentId !== null,
    });

    useEffect(() => {
        if (!isOpen) return;
        setStatus('RECEIVED');
        setUsedCenterId('');
        setMemo('');
    }, [isOpen, paymentId]);

    const addMutation = useMutation({
        mutationFn: () => ownerPaymentsApi.addRefundRecord(paymentId, {status, memo: memo.trim(), used_center_id: usedCenterId === '' ? null : Number(usedCenterId)}),
        onSuccess: async () => {
            setMemo('');
            await queryClient.invalidateQueries({queryKey: ['owner', 'payments']});
        },
    });

    const closeModal = () => {
        if (!addMutation.isPending) onClose();
    };

    const otherCenters = (centersQuery.data ?? []).filter(item => item.id !== center?.id);

    return (
        <CenterModal isOpen={isOpen} onClose={closeModal} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>해지·환불 기록</h2>
                <p className={modalDescriptionClassName}>
                    {payment === null ? '' : `${payment.center_user.name}님의 ${payment.product_name} 결제(${formatWon(payment.amount)})`}
                </p>
            </div>

            <div className="max-h-[50vh] overflow-y-auto pr-[23.81px] pl-[24.02px]">
                {center?.refund_policy && (
                    <div className="mt-[16px]">
                        <p className={modalFieldLabelClassName}>지점 환불 규정</p>
                        <p className={`mt-[4px] whitespace-pre-line wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{center.refund_policy}</p>
                    </div>
                )}

                <div className="mt-[16px]">
                    <p className={modalFieldLabelClassName}>진행 이력</p>
                    {recordsQuery.isLoading && <Skeleton className="mt-[8px] h-[36px] w-full rounded-[8px]"/>}
                    {recordsQuery.data?.length === 0 && <EmptyNotice className="mt-[8px]">아직 남긴 기록이 없어요</EmptyNotice>}
                    <ul className="mt-[4px]">
                        {(recordsQuery.data ?? []).map(record => (
                            <li key={record.id} className={`border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[8px] last:border-b-0 dark:border-[var(--prot-dark-border-default)] ${bodySmallClassName}`}>
                                <p className={`font-bold ${primaryTextClassName}`}>
                                    {refundRecordStatusLabels[record.status]} <span className={`font-normal ${secondaryTextClassName}`}>{formatDateTime(record.created_at, '.')}{record.used_center ? ` · 이용 지점 ${record.used_center.name}` : ''}</span>
                                </p>
                                <p className={`mt-[2px] whitespace-pre-line wrap-anywhere ${primaryTextClassName}`}>{record.memo}</p>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-[12px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-status`} className={modalFieldLabelClassName}>상태</label>
                        <select id={`${fieldId}-status`} value={status} onChange={event => setStatus(event.target.value)} className={`px-[8px] ${modalInputClassName}`}>
                            {Object.entries(refundRecordStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </div>
                    {otherCenters.length > 0 && (
                        <div className="min-w-0">
                            <label htmlFor={`${fieldId}-center`} className={modalFieldLabelClassName}>이용 지점</label>
                            <select id={`${fieldId}-center`} value={usedCenterId} onChange={event => setUsedCenterId(event.target.value)} className={`px-[8px] ${modalInputClassName}`}>
                                <option value="">판매 지점과 같음</option>
                                {otherCenters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                            </select>
                        </div>
                    )}
                </div>
                <label htmlFor={`${fieldId}-memo`} className={`mt-[12px] ${modalFieldLabelClassName}`}>사유, 공제 근거</label>
                <textarea id={`${fieldId}-memo`} value={memo} maxLength={memoMaxLength} rows={3} onChange={event => setMemo(event.target.value)} className={`mb-[4px] h-auto! px-[11.863px] py-[8px] ${modalInputClassName}`}/>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={addMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>닫기</button>
                <button type="button" onClick={() => addMutation.mutate()} disabled={memo.trim() === '' || addMutation.isPending} className={modalSaveButtonClassName}>기록 남기기</button>
            </div>
        </CenterModal>
    );
}
