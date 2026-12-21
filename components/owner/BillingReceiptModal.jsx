'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {formatDate, formatDateRange, formatNumber} from "@/lib/util/utils";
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

export default function BillingReceiptModal({payment, isOpen, onClose}) {
    const titleId = useId();

    const rows = payment === null ? [] : [
        {label: '카드 승인번호', value: payment.card_approval_number},
        {label: '결제 금액', value: `${formatNumber(payment.amount)}원`},
        {label: '결제일', value: formatDate(payment.paid_at, '.')},
    ].filter(row => row.value !== null);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>이용요금 영수증</h2>
                <p className={modalDescriptionClassName}>{payment === null ? '' : `${formatDateRange(payment.period_started_on, payment.period_ended_on, '.')} 이용요금`}</p>
            </div>

            <div className="pt-[18px] pr-[23.81px] pl-[24.02px]">
                <p className={`break-keep ${bodySmallClassName} ${primaryTextClassName}`}>
                    영수증을 열면 토스페이먼츠 인증 화면이 먼저 표시돼요. 아래 값을 입력하면 영수증을 조회할 수 있어요.
                </p>
                <dl className="mt-[10px]">
                    {rows.map(row => (
                        <div key={row.label} className={modalInfoRowClassName}>
                            <dt className={`flex-none ${secondaryTextClassName}`}>{row.label}</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere tabular-nums ${primaryTextClassName}`}>{row.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} className={modalCancelButtonClassName}>닫기</button>
                {payment !== null && <a href={payment.receipt_url} target="_blank" rel="noopener noreferrer" className={modalSaveButtonClassName}>영수증 열기</a>}
            </div>
        </CenterModal>
    );
}
