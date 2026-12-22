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

// 거래명세서 모달. 결제 표 비고 칸 메뉴(PaymentReceiptMenu)의 거래명세서 출력으로 띄운다 (설계 10 화면별 API 121, 정해야할것 10-B6)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
//   모양은 결제 환불 모달(PaymentRefundModal)처럼 회원권 추가 모달의 틀, 제목 줄, 버튼 띠를 쓰고, 폭은 거래명세서(A4 세로 210mm)에 맞춘다
// 값은 GET /api/owner/payments/{payment} 로 받는다. 인쇄하기는 브라우저 인쇄 창을 열고 거기서 프린터나 PDF 저장을 고른다
//   새 탭으로 열지 않는 것은 새 탭이 마지막으로 고른 지점으로 열려서(OwnerUserSync), 다른 탭에서 지점을 바꾸면 이 결제를 조회할 수 없기 때문이다
// 열 때마다 새로 받고, 받는 동안은 스켈레톤을 두고 인쇄하기를 막는다. 같은 결제를 다시 열면 전에 받아둔 값(환불 전 금액, 바꾸기 전 상호)이 남아있어 그 값을 보여주거나 인쇄하지 않게 한다

// 인쇄할 때 body 바로 아래에 둔 사본만 남기고, 종이 여백을 0 으로 두어 브라우저가 찍는 헤더, 푸터(제목, 주소, 날짜)를 뺀다. 종이 여백은 거래명세서의 안쪽 여백이 대신한다
// 모달이 열려있을 때만 붙어서 다른 화면의 인쇄에는 영향이 없다. html 은 모달이 스크롤을 막아둔 것(useOverlayLock)과 다크 모드 바탕을 되돌린다
const printStyle = `
@page { size: A4; margin: 0; }
@media print {
    html, body { overflow: visible !important; background: #fff !important; }
    body > *:not([data-payment-statement-print]) { display: none !important; }
    body > [data-payment-statement-print] { display: block !important; }
}
`;

// 받는 동안의 거래명세서 자리. 받은 뒤의 종이와 같은 여백, 같은 줄 높이로 회색 상자를 둔다 (흰 종이 위라 다크 모드에서도 밝은 회색이다)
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

// payment: 거래명세서를 출력할 결제 (결제 표 행. 처음 열기 전이면 null), isOpen: 열림, onClose: 닫기
export default function PaymentStatementModal({payment, isOpen, onClose}) {
    const titleId = useId();

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const detailQuery = useQuery({
        queryKey: ['owner', 'payments', 'detail', payment === null ? null : payment.id],
        queryFn: () => ownerPaymentsApi.show(payment.id).then(response => response.data.data),
        enabled: isOpen && payment !== null,
    });
    const hasLatestData = detailQuery.isSuccess && !detailQuery.isFetching && !detailQuery.isPlaceholderData;
    const statementPayment = hasLatestData ? detailQuery.data : null;

    const printStatement = async () => {
        // 글꼴을 받는 중이면 다 받은 뒤에 인쇄 창을 연다 (받기 전에 열면 다른 글꼴로 찍힌다)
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

                {/* 종이 바로 아래에 붙도록 버튼 띠의 위 간격을 없앤다 */}
                <div className={`${modalFooterClassName} mt-0!`}>
                    <button type="button" onClick={onClose} className={modalCancelButtonClassName}>닫기</button>
                    <button type="button" onClick={printStatement} disabled={statementPayment === null} className={modalSaveButtonClassName}>인쇄하기</button>
                </div>
            </CenterModal>

            {/* 인쇄용 사본. 화면에서는 숨기고, 메뉴와 모달 밖 body 바로 아래에 둬서 인쇄할 때 이것만 남긴다 */}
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
