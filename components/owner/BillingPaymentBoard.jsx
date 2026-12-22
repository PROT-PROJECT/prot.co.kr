'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BillingReceiptModal from "@/components/owner/BillingReceiptModal";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import {getCardText, subscriptionPaymentStatusTones} from "@/components/owner/ownerBilling";
import useListPageClamp from "@/hooks/useListPageClamp";
import {ownerSubscriptionQueryKey} from "@/hooks/useOwnerSubscriptionQuery";
import useQueryForm from "@/hooks/useQueryForm";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";
import {FormatSubscriptionPaymentStatus, SubscriptionPaymentStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateRange, formatDateTime, formatListCountLabel, formatNumber} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
    tableHeaderLabelClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 요금 결제 화면의 이용요금 결제 내역 표 (BillingPanel). 결제 내역(PaymentBoard)의 표 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
// GET /api/owner/subscription/payments (page). 10건씩, 최근 결제부터. 실패한 결제도 사유와 함께 보여준다
//   페이지는 주소(?page=)에 둔다. 1보다 작은 페이지는 1, 마지막보다 뒤 페이지는 마지막 페이지로 옮긴다 (useListPageClamp)
// 결제일은 결제한 시각이고, 결제되지 않은 결제는 결제를 시도한 시각이다. 부분 환불한 결제는 금액 아래에 환불 금액을 적는다
// 영수증 버튼은 영수증 모달(BillingReceiptModal)을 띄운다

// 받기 전 스켈레톤 행 수. 매월 한 건씩 늘어서 처음에는 몇 건뿐이다
const skeletonRowCount = 3;

// 결제일, 이용 기간, 결제 카드, 금액, 상태, 영수증(실패하면 사유)
const columnsClassName = 'grid grid-cols-[minmax(0,130fr)_minmax(0,170fr)_minmax(0,190fr)_minmax(0,130fr)_120px_minmax(0,200fr)]';

const rowClassName = `min-h-[56.67px] items-center border-b-[0.667px] py-[10px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `mt-[9px] pl-[14px] ${tableHeaderLabelClassName}`;

const cellClassName = `min-w-0 pl-[14px] ${bodySmallClassName}`;

const receiptButtonClassName = `flex h-[32px] cursor-pointer items-center justify-center rounded-[10px] border px-[12px] font-semibold whitespace-nowrap ${labelSmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const skeletonWidthClassNames = ['w-[104px]', 'w-[140px]', 'w-[150px]', 'w-[70px]', 'w-[64px]', 'w-[56px]'];

export default function BillingPaymentBoard({className = ''}) {
    const {form, setForm} = useQueryForm({page: 1});
    const page = Math.max(form.page, 1);
    // 영수증 모달의 결제. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [receiptPayment, setReceiptPayment] = useState(null);
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const listQuery = useQuery({
        queryKey: [...ownerSubscriptionQueryKey, 'payments', {page}],
        queryFn: () => ownerSubscriptionApi.payments({page}).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const payments = listQuery.data === undefined ? null : listQuery.data.data;

    const openReceiptModal = (payment) => {
        setReceiptPayment(payment);
        setIsReceiptModalOpen(true);
    };

    return (
        <section aria-labelledby="billing-payment-board-title" className={className}>
            <h2 id="billing-payment-board-title" className={`truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>이용요금 결제 내역</h2>

            <div className={`mt-[10.25px] ${cardClassName}`}>
                <div role="table" aria-labelledby="billing-payment-board-title" aria-busy={isListLoading}>
                    <div role="row" className={`h-[37.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`}>
                        <span role="columnheader" className={headerLabelClassName}>결제일</span>
                        <span role="columnheader" className={headerLabelClassName}>이용 기간</span>
                        <span role="columnheader" className={headerLabelClassName}>결제 카드</span>
                        <span role="columnheader" className={headerLabelClassName}>금액</span>
                        <span role="columnheader" className={headerLabelClassName}>상태</span>
                        <span role="columnheader" className={headerLabelClassName}>영수증</span>
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            {skeletonWidthClassNames.map(widthClassName => (
                                <span key={widthClassName} role="cell" className="pl-[14px]"><Skeleton className={`h-[14px] max-w-full rounded-[4px] ${widthClassName}`}/></span>
                            ))}
                        </div>
                    ))}

                    {!isListLoading && payments !== null && payments.length === 0 && (
                        <EmptyNotice className="px-[19.69px] py-[20px]">아직 결제 내역이 없어요</EmptyNotice>
                    )}

                    {!isListLoading && payments !== null && payments.map(payment => (
                        <div key={payment.id} role="row" className={rowClassName}>
                            <span role="cell" className={`${cellClassName} truncate font-semibold tabular-nums ${primaryTextClassName}`}>{formatDateTime(payment.paid_at ?? payment.created_at, '.')}</span>
                            <span role="cell" className={`${cellClassName} truncate font-semibold tabular-nums ${secondaryTextClassName}`}>{formatDateRange(payment.period_started_on, payment.period_ended_on, '.')}</span>
                            <span role="cell" className={`${cellClassName} truncate font-semibold tabular-nums ${secondaryTextClassName}`}>{getCardText(payment)}</span>
                            <span role="cell" className={`${cellClassName} font-extrabold tabular-nums ${primaryTextClassName}`}>
                                <span className="block truncate">{formatNumber(payment.amount)}원</span>
                                {payment.status === SubscriptionPaymentStatus.REFUNDED && (
                                    <span className={`block truncate font-semibold ${captionClassName} ${tertiaryTextClassName}`}>환불 {formatNumber(payment.refund_amount)}원</span>
                                )}
                            </span>
                            <span role="cell" className="min-w-0 pl-[14px]">
                                <OwnerDotBadge label={FormatSubscriptionPaymentStatus[payment.status]} tone={subscriptionPaymentStatusTones[payment.status]} className={tableDotBadgeClassName} dotClassName={tableDotBadgeDotClassName}/>
                            </span>
                            <span role="cell" className="min-w-0 pr-[14px] pl-[14px]">
                                <ReceiptCell payment={payment} onOpenReceipt={openReceiptModal}/>
                            </span>
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '건'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.69px]"
                />
            </div>

            <BillingReceiptModal payment={receiptPayment} isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)}/>
        </section>
    );
}

// 영수증 칸. 결제되지 않은 결제는 사유를 적는다. 사유는 카드사 문구라 길면 줄을 바꾼다
function ReceiptCell({payment, onOpenReceipt}) {
    if (payment.receipt_url !== null) {
        return (
            <button type="button" onClick={() => onOpenReceipt(payment)} aria-haspopup="dialog" aria-label={`${formatDate(payment.paid_at, '.')} 결제 영수증`} className={receiptButtonClassName}>영수증</button>
        );
    }

    return (
        <span className={`block font-normal break-keep wrap-anywhere ${captionClassName} ${secondaryTextClassName}`}>{payment.failure_message ?? EMPTY_CELL_LABEL}</span>
    );
}
