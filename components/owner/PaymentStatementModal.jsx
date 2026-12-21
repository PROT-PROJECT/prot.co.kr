'use client';

import {useId} from "react";
import {createPortal} from "react-dom";
import {useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import PaymentStatementSheet from "@/components/owner/PaymentStatementSheet";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
} from "@/components/owner/ownerClassNames";

const printStyle = `
@page { size: A4; margin: 0; }
@media print {
    html, body { overflow: visible !important; background: #fff !important; }
    body > *:not([data-payment-statement-print]) { display: none !important; }
    body > [data-payment-statement-print] { display: block !important; }
}
`;

function StatementSheetSkeleton() {
    const boxClassName = 'rounded-[4px] dark:bg-[var(--prot-color-supporting-efefef)]!';

    return (
        <div aria-busy="true" className="w-full bg-white px-[14mm] py-[16mm]">
            <Skeleton className={`mx-auto h-[34px] w-[180px] ${boxClassName}`}/>
            <Skeleton className={`mt-[18px] h-[18px] w-[132px] ${boxClassName}`}/>
            <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
                <Skeleton className={`h-[166px] ${boxClassName}`}/>
                <Skeleton className={`h-[166px] ${boxClassName}`}/>
            </div>
            <Skeleton className={`mt-[12px] h-[46px] ${boxClassName}`}/>
            <Skeleton className={`mt-[12px] h-[100px] ${boxClassName}`}/>
            <Skeleton className={`mt-[14px] h-[18px] w-[380px] ${boxClassName}`}/>
        </div>
    );
}

export default function PaymentStatementModal({payment, isOpen, onClose}) {
    const titleId = useId();

    const detailQuery = useQuery({
        queryKey: ['owner', 'payments', 'detail', payment === null ? null : payment.id],
        queryFn: () => ownerPaymentsApi.show(payment.id).then(response => response.data.data),
        enabled: isOpen && payment !== null,
    });
    const hasLatestData = detailQuery.isSuccess && !detailQuery.isFetching && !detailQuery.isPlaceholderData;
    const statementPayment = hasLatestData ? detailQuery.data : null;

    const printStatement = async () => {
        await document.fonts.ready;
        window.print();
    };

    return (
        <>
            <CenterModal
                isOpen={isOpen}
                onClose={onClose}
                closeOnDimClick
                dimClassName="bg-[rgba(0,0,0,0.45)]"
                labelledBy={titleId}
                panelClassName={`${modalPanelClassName} max-w-[210mm]!`}
            >
                <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                    <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>거래명세서</h2>
                    <p className={modalDescriptionClassName}>{payment === null ? '' : `${payment.center_user.name}님의 ${payment.product_name} 결제`}</p>
                </div>

                {statementPayment !== null && <PaymentStatementSheet payment={statementPayment}/>}
                {statementPayment === null && (detailQuery.isError
                    ? <EmptyNotice className="px-[24px] py-[40px] text-center">거래명세서를 불러오지 못했어요</EmptyNotice>
                    : <StatementSheetSkeleton/>
                )}

                <div className={`${modalFooterClassName} mt-0!`}>
                    <button type="button" onClick={onClose} className={modalCancelButtonClassName}>닫기</button>
                    <button type="button" onClick={printStatement} disabled={statementPayment === null} className={modalSaveButtonClassName}>인쇄하기</button>
                </div>
            </CenterModal>

            {isOpen && statementPayment !== null && createPortal(
                <div data-payment-statement-print="" className="hidden">
                    <style>{printStyle}</style>
                    <PaymentStatementSheet payment={statementPayment}/>
                </div>,
                document.body
            )}
        </>
    );
}
