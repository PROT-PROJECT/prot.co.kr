'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPaymentStatus, PaymentStatus} from "@/enums/statuses";
import {FormatPaymentMethod, PaymentMethod} from "@/enums/types";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDateTime, formatPaymentMethod, formatWon, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const statusBadgeTones = {
    [PaymentStatus.PAID]: badgeTones.success,
    [PaymentStatus.REFUNDED]: badgeTones.inactive,
};

const statusTabs = [
    {value: '', label: '전체'},
    ...toSelectOptions(Object.values(PaymentStatus), FormatPaymentStatus),
];

const methodOptions = toSelectOptions(Object.values(PaymentMethod), FormatPaymentMethod);

const getTossOrderId = payment => payment.toss_order_id ?? EMPTY_CELL_LABEL;

const getRefundLabel = payment => (payment.refund_amount === null ? null : `${formatWon(payment.refund_amount)} 환불`);

const columns = [
    {key: 'paid_at', label: '결제일', width: '140fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(payment.paid_at, '.')}</span>},
    getAdminCenterColumn('130fr'),
    {
        key: 'toss_order_id', label: '거래번호', width: '200fr',
        render: payment => <span className={`block truncate ${tableMainTextClassName} ${payment.toss_order_id === null ? tertiaryTextClassName : ''}`}>{getTossOrderId(payment)}</span>,
    },
    {key: 'product_name', label: '상품', width: '190fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{payment.product_name}</span>},
    {key: 'method', label: '결제 방식', width: '110fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{formatPaymentMethod(payment)}</span>},
    {key: 'amount', label: '금액', width: '130fr', render: payment => <AdminCellText main={formatWon(payment.amount)} sub={getRefundLabel(payment)}/>},
    {
        key: 'status', label: '상태', width: '80px',
        render: payment => <OwnerDotBadge label={FormatPaymentStatus[payment.status]} tone={statusBadgeTones[payment.status]} className={adminDotBadgeClassName}/>,
    },
];

const panel = {
    title: '결제 정보',
    getSubtitle: payment => `${payment.center.name} ${payment.product_name}`,
    isReadonly: () => true,
    fields: [
        {type: 'readonly', label: '상품', getValue: payment => payment.product_name, hint: '결제 기록은 고칠 수 없어요. 환불은 대표 웹 결제 내역에서 할 수 있어요.'},
        {
            type: 'info', rows: [
                {label: '결제일', getValue: payment => formatDateTime(payment.paid_at, '.')},
                {label: '센터', getValue: payment => payment.center.name},
                {label: '거래번호', getValue: getTossOrderId},
                {label: '결제 방식', getValue: formatPaymentMethod},
                {label: '금액', getValue: payment => formatWon(payment.amount)},
                {label: '상태', getValue: payment => FormatPaymentStatus[payment.status]},
                {label: '환불일', getValue: payment => formatDateTime(payment.refunded_at, '.'), isHidden: payment => payment.refunded_at === null},
                {label: '환불 금액', getValue: payment => formatWon(payment.refund_amount), isHidden: payment => payment.refund_amount === null},
            ],
        },
    ],
};

function PaymentIndex() {
    return (
        <AdminIndex
            url="/api/admin/payments"
            name="결제"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: '', method: ''}}
            tabs={{key: 'status', label: '결제 상태', items: statusTabs}}
            filters={[
                adminCenterFilter,
                {key: 'method', label: '결제 방식', allLabel: '결제 방식 전체', options: methodOptions},
            ]}
            sorts={[
                {value: '', label: '결제일 ↓'},
                {value: 'paid_at:asc', label: '결제일 ↑'},
                {value: 'amount:desc', label: '금액 ↓'},
                {value: 'amount:asc', label: '금액 ↑'},
            ]}
            panel={panel}
            emptyText="해당하는 결제가 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <PaymentIndex/>
        </Suspense>
    );
}
