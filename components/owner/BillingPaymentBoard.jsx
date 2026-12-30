'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BillingReceiptModal from "@/components/owner/BillingReceiptModal";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import useListPageClamp from "@/hooks/useListPageClamp";
import {ownerSubscriptionQueryKey} from "@/hooks/useOwnerSubscriptionQuery";
import useQueryForm from "@/hooks/useQueryForm";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {FormatSubscriptionPaymentStatus, SubscriptionPaymentStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateRange, formatListCountLabel, formatNumber} from "@/lib/util/utils";
import {getCardText} from "@/components/owner/ownerBilling";
import {
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    settingsCardClassName,
    settingsCardTitleClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 요금 결제 화면의 청구 내역 카드 (BillingPanel). Figma 센터 관리 / 요금 결제의 오른쪽 카드다 (결제일, 실결제액, 상태, 영수증 네 칸). 실결제액은 환불을 뺀 금액이고 결제되지 않은 결제는 -
// GET /api/owner/subscription/payments (page). 10건씩, 최근 결제부터. 실패한 결제도 사유와 함께 보여준다
//   페이지는 주소(?page=)에 둔다. 1보다 작은 페이지는 1, 마지막보다 뒤 페이지는 마지막 페이지로 옮긴다 (useListPageClamp)
// 결제일은 결제한 날이고, 결제되지 않은 결제는 결제를 시도한 날이다. 환불한 결제는 금액 아래에 환불 금액을, 결제되지 않은 결제는 상태 아래에 사유를 적는다
// 영수증 버튼은 영수증 모달(BillingReceiptModal)을 띄운다

// 받기 전 스켈레톤 행 수. 매월 한 건씩 늘어서 처음에는 몇 건뿐이다
const skeletonRowCount = 3;

// 결제일, 실결제액, 상태, 영수증
const columnsClassName = 'grid grid-cols-4 items-center gap-x-[8px] px-[10px] text-center';

const rowClassName = `min-h-[64px] border-b-[0.667px] py-[10px] last:border-b-0 ${borderColorClassName} ${columnsClassName}`;

const cellClassName = `min-w-0 ${bodySmallClassName}`;

export function useSubscriptionPaymentsQuery(page) {
    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    return useQuery({
        queryKey: [...ownerSubscriptionQueryKey, 'payments', {page}],
        queryFn: () => ownerSubscriptionApi.payments({page}).then(response => response.data),
    });
}

// 환불을 뺀 결제 금액. 결제되지 않은 결제는 null
export const getPaidAmount = (payment) => (payment.paid_at === null ? null : payment.amount - (payment.status === SubscriptionPaymentStatus.REFUNDED ? payment.refund_amount : 0));

const receiptButtonClassName = `flex h-[32px] cursor-pointer items-center justify-center rounded-[10px] border px-[12px] font-semibold whitespace-nowrap ${labelSmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const skeletonWidthClassNames = ['w-[76px]', 'w-[70px]', 'w-[56px]', 'w-[40px]'];

export default function BillingPaymentBoard() {
    const {form, setForm} = useQueryForm({page: 1});
    const page = Math.max(form.page, 1);
    // 영수증 모달의 결제. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [receiptPayment, setReceiptPayment] = useState(null);
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

    const listQuery = useSubscriptionPaymentsQuery(page);
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const payments = listQuery.data === undefined ? null : listQuery.data.data;

    const openReceiptModal = (payment) => {
        setReceiptPayment(payment);
        setIsReceiptModalOpen(true);
    };

    return (
        // 모달은 카드 밖에 그린다 (카드의 drop-shadow 는 CSS filter 다)
        <div className="flex min-w-0 flex-col">
            <section aria-labelledby="billing-payment-board-title" className={`flex flex-1 flex-col p-[24px] ${settingsCardClassName}`}>
                <h2 id="billing-payment-board-title" className={settingsCardTitleClassName}>청구 내역</h2>
                <p className={`mt-[4px] ${bodySmallClassName} ${secondaryTextClassName}`}>월별 이용 요금과 결제 상태를 확인합니다.</p>

                <div role="table" aria-labelledby="billing-payment-board-title" aria-busy={isListLoading} className="mt-[16px]">
                    <div role="row" className={`${columnsClassName} h-[40px] rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                        {['결제일', '실결제액', '상태', '영수증'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            {skeletonWidthClassNames.map(widthClassName => (
                                <span key={widthClassName} role="cell" className="flex justify-center"><Skeleton className={`h-[14px] max-w-full rounded-[4px] ${widthClassName}`}/></span>
                            ))}
                        </div>
                    ))}

                    {!isListLoading && payments !== null && payments.length === 0 && (
                        <EmptyNotice className="px-[10px] py-[20px]">아직 결제 내역이 없어요</EmptyNotice>
                    )}

                    {!isListLoading && payments !== null && payments.map(payment => (
                        <div key={payment.id} role="row" className={rowClassName}>
                            <span role="cell" className={`${cellClassName} tabular-nums ${secondaryTextClassName}`}>
                                <span className="block">{formatDate(payment.paid_at ?? payment.created_at, '.')}</span>
                                {/* 시안에 없는 이용 기간과 결제 카드 (예비 시안) */}
                                <span className={`block break-keep ${captionClassName} ${tertiaryTextClassName}`}>{formatDateRange(payment.period_started_on, payment.period_ended_on, '.')}</span>
                                <span className={`block break-keep ${captionClassName} ${tertiaryTextClassName}`}>{getCardText(payment)}</span>
                            </span>
                            <span role="cell" className={`${cellClassName} font-extrabold tabular-nums wrap-anywhere ${primaryTextClassName}`}>
                                <span className="block">{payment.paid_at === null ? EMPTY_CELL_LABEL : `${formatNumber(getPaidAmount(payment))}원`}</span>
                                {payment.status === SubscriptionPaymentStatus.REFUNDED && (
                                    <span className={`block font-semibold ${captionClassName} ${tertiaryTextClassName}`}>환불 {formatNumber(payment.refund_amount)}원</span>
                                )}
                            </span>
                            <span role="cell" className={`${cellClassName} break-keep wrap-anywhere ${secondaryTextClassName}`}>
                                {FormatSubscriptionPaymentStatus[payment.status]}
                                {payment.paid_at === null && payment.failure_message !== null && <span className={`block ${captionClassName} ${tertiaryTextClassName}`}>{payment.failure_message}</span>}
                            </span>
                            <span role="cell" className="flex min-w-0 justify-center">
                                <ReceiptCell payment={payment} onOpenReceipt={openReceiptModal}/>
                            </span>
                        </div>
                    ))}
                </div>

                {listQuery.data !== undefined && listQuery.data.meta.last_page > 1 && (
                    <OwnerListFooter
                        countLabel={formatListCountLabel(listQuery.data.meta, '건')}
                        page={page}
                        lastPage={listQuery.data.meta.last_page}
                        onChangePage={nextPage => setForm({page: nextPage})}
                        className="mt-[8.22px]"
                        countClassName="mt-[5px] pl-[10px]"
                    />
                )}
                <p className={`mt-auto pt-[24px] break-keep ${captionClassName} ${secondaryTextClassName}`}>회원이 구매한 이용권과 PT 내역은 왼쪽 메뉴의 결제 내역에서 확인할 수 있습니다.</p>
            </section>

            <BillingReceiptModal payment={receiptPayment} isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)}/>
        </div>
    );
}

// 영수증 칸. 결제되지 않은 결제는 영수증이 없다
function ReceiptCell({payment, onOpenReceipt}) {
    if (payment.receipt_url === null) {
        return <span className={`${captionClassName} ${secondaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>;
    }

    return (
        <button type="button" onClick={() => onOpenReceipt(payment)} aria-haspopup="dialog" aria-label={`${formatDate(payment.paid_at, '.')} 결제 영수증`} className={receiptButtonClassName}>보기</button>
    );
}
