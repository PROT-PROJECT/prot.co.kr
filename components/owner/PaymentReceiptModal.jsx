'use client';

import {useId} from "react";
import {useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {formatDate, formatWon} from "@/lib/util/utils";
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

// 영수증 모달. 결제 표 비고 칸 메뉴(PaymentReceiptMenu)의 영수증 출력으로 띄운다. 회원앱에서 토스페이먼츠로 받은 결제에만 있다 (사용자 결정 12-14, 정해야할것 10-B6)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
// 토스가 발급한 영수증 주소는 거래 당사자인지 확인하는 인증 화면이 먼저 나온다. 거기에 넣을 값(카드는 승인번호, 계좌이체는 은행, 간편결제는 결제기관, 결제 금액, 결제일)을 보여주고 [영수증 열기]가 새 탭으로 연다
//   인증 방법은 토스가 결제마다 정한다 (https://www.tosspayments.com/blog/articles/53361). 이 값으로 열리지 않는 결제가 있어 인증이 필요 없는 상점관리자 조회를 같이 안내한다
// 값은 GET /api/owner/payments/{payment}/receipt 로 받는다. 결제 금액과 결제일은 결제 표 행의 값이다

// payment: 영수증을 열 결제 (결제 표 행. 처음 열기 전이면 null), isOpen: 열림, onClose: 닫기
export default function PaymentReceiptModal({payment, isOpen, onClose}) {
    const titleId = useId();

    // 불러오기 실패 문구(발급된 영수증이 없음 등)는 axiosInstance 가 알림으로 띄운다
    const receiptQuery = useQuery({
        queryKey: ['owner', 'payments', 'receipt', payment === null ? null : payment.id],
        queryFn: () => ownerPaymentsApi.receipt(payment.id).then(response => response.data.data),
        enabled: isOpen && payment !== null,
    });
    // 다른 결제의 값을 받는 동안 이전 결제 값(keepPreviousData)을 보여주지 않는다
    const receipt = receiptQuery.data === undefined || receiptQuery.isPlaceholderData ? null : receiptQuery.data;

    const rows = payment === null ? [] : [
        ...(receipt === null ? [] : [
            {label: '카드 승인번호', value: receipt.card_approval_number},
            {label: '은행', value: receipt.bank_name},
            {label: '결제기관', value: receipt.easy_pay_provider},
            {label: '현금영수증 발급 번호', value: receipt.cash_receipt_number},
        ].filter(row => row.value !== null)),
        {label: '결제 금액', value: formatWon(payment.amount)},
        {label: '결제일', value: formatDate(payment.paid_at, '.')},
    ];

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
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>영수증 출력</h2>
                <p className={modalDescriptionClassName}>{payment === null ? '' : `${payment.center_user.name}님의 ${payment.product_name} 결제`}</p>
            </div>

            {receipt === null && receiptQuery.isError
                ? <EmptyNotice className="px-[24px] pt-[40px] pb-[18px] text-center">영수증을 불러오지 못했어요</EmptyNotice>
                : (
                    <div aria-busy={receipt === null} className="pt-[18px] pr-[23.81px] pl-[24.02px]">
                        <p className={`break-keep ${bodySmallClassName} ${primaryTextClassName}`}>
                            영수증을 열면 토스페이먼츠 인증 화면이 먼저 표시돼요. 아래 값을 입력하면 영수증을 조회할 수 있어요.
                        </p>
                        <dl className="mt-[10px]">
                            {receipt === null && (
                                <div className={modalInfoRowClassName}>
                                    <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
                                    <Skeleton className="h-[14px] w-[64px] rounded-[4px]"/>
                                </div>
                            )}
                            {rows.map(row => (
                                <div key={row.label} className={modalInfoRowClassName}>
                                    <dt className={`flex-none ${secondaryTextClassName}`}>{row.label}</dt>
                                    <dd className={`min-w-0 text-right font-semibold wrap-anywhere tabular-nums ${primaryTextClassName}`}>{row.value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className={`mt-[10px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                            이 값으로 열리지 않으면 토스페이먼츠 상점관리자에서 인증 없이 조회해주세요.
                        </p>
                    </div>
                )
            }

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} className={modalCancelButtonClassName}>닫기</button>
                {receipt === null
                    ? <button type="button" disabled className={modalSaveButtonClassName}>영수증 열기</button>
                    : <a href={receipt.receipt_url} target="_blank" rel="noopener noreferrer" className={modalSaveButtonClassName}>영수증 열기</a>
                }
            </div>
        </CenterModal>
    );
}
