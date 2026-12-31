'use client';

import FlowScreen, {FlowRow, flowBoxClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import useMyPaymentsQuery from "@/hooks/useMyPaymentsQuery";
import {FormatPaymentStatus} from "@/enums/statuses";
import {FormatPaymentMethod} from "@/enums/types";
import {formatDate, formatWon} from "@/lib/util/utils";

const refundRecordLabels = {RECEIVED: '접수', REVIEWING: '검토 중', DONE: '처리 완료', REJECTED: '환불 불가'};

// 회원의 결제·환불 내역. 시안이 없어 휴회·신고 내역과 같은 틀을 쓴다. 기록만 보여 주고 환불액을 계산하지 않는다
export default function MyPayments() {
    const {data: payments, isPending, isError} = useMyPaymentsQuery();

    return (
        <FlowScreen title="결제·환불 내역" fallbackHref="/mypage/membership" description="해지와 환불은 판매한 헬스장에 문의해 주세요." heading={payments && `결제 ${payments.length}건`}>
            {isPending && <div aria-busy="true"><Skeleton className="h-[160px] w-full rounded-[18px]"/></div>}
            {isError && <p className={flowSubClassName}>결제 내역을 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
            {payments?.map(payment => (
                <article key={payment.id} className={flowBoxClassName}>
                    <p className="mb-[6px] break-keep wrap-anywhere font-extrabold">{payment.product_name}</p>
                    <FlowRow label="결제일" value={payment.paid_at ? formatDate(payment.paid_at, '.') : '-'}/>
                    <FlowRow label="결제 금액" value={formatWon(payment.amount)}/>
                    {payment.discount_amount > 0 && <FlowRow label="할인" value={formatWon(payment.discount_amount)}/>}
                    <FlowRow label="결제 수단" value={`${FormatPaymentMethod[payment.method] ?? '-'}${payment.installment_months > 1 ? ` · ${payment.installment_months}개월 할부` : ''}`}/>
                    <FlowRow label="상태" value={FormatPaymentStatus[payment.status] ?? '-'}/>
                    {payment.refunded_at && <FlowRow label="환불일" value={formatDate(payment.refunded_at, '.')}/>}
                    {payment.refund_amount !== null && <FlowRow label="환불 금액" value={formatWon(payment.refund_amount)} isAccent/>}
                    {payment.refund_records.map((record, index) => (
                        <FlowRow key={index} label={`해지·환불 ${formatDate(record.created_at, '.')}`} value={refundRecordLabels[record.status] ?? '-'}/>
                    ))}
                    <div className={`mt-[8px] wrap-anywhere ${flowSubClassName}`}>
                        <p>판매 헬스장: {payment.center.name}</p>
                        {payment.center.address && <p>{payment.center.address}</p>}
                        {payment.center.contact && <p><a href={`tel:${payment.center.contact}`} className="underline">{payment.center.contact}</a></p>}
                    </div>
                </article>
            ))}
        </FlowScreen>
    );
}
