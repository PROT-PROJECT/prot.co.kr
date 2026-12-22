'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {getCardText, subscriptionPaymentStatusTones} from "@/components/owner/ownerBilling";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatSubscriptionPaymentStatus, SubscriptionPaymentStatus} from "@/enums/statuses";
import {formatDateRange, formatDateTime, formatNumber, formatWon, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 이용요금 결제. 센터가 프로티에 내는 월 이용요금의 결제 기록이다 (고객 답 12-14, 설계서 17 이용요금.md). 회원이 센터에 내는 PT, 회원권 결제는 결제 화면(payments)이다
 * 목록: GET /api/admin/subscription-payments (status, center_id, order_by, order_direction, page). 결제를 시도할 때마다 한 건이라 실패한 결제도 나온다. 기본 정렬은 최근 시도순이다
 *   started_at, ended_at(결제를 시도한 날 기간)은 목록 부품에 기간 필터가 없어 두지 않았다
 *   센터 필터는 센터 목록 API 가 지우지 않은 센터만 줘서 지운 센터의 결제는 고를 수 없다
 * 상세: GET /api/admin/subscription-payments/{id}
 * 환불: PATCH /api/admin/subscription-payments/{id}/refund (refund_amount, refund_reason). 해지만으로는 환불하지 않고 센터가 따로 요청한 환불을 프로티가 확인해 처리한다
 *   한 결제는 한 번만 환불한다. 결제 완료가 아닌 결제(is_refundable 0)는 환불 칸과 버튼을 두지 않는다. 결제 금액보다 크면 서버가 거절한다
 *   결제 기록은 고치거나 지울 수 없다
 */

const url = '/api/admin/subscription-payments';

const statusTabs = [
    {value: '', label: '전체'},
    ...toSelectOptions(Object.values(SubscriptionPaymentStatus), FormatSubscriptionPaymentStatus),
];

const isRefundable = payment => payment.is_refundable === 1;

// 정기결제는 예약 명령(subscriptions:charge)이 결제일과 재시도일에 한 결제이고, 직접 결제는 대표가 대표 웹에서 한 결제다 (첫 결제, 밀린 이용요금, 이용이 끝난 뒤 다시 하는 결제)
const getTypeLabel = payment => (payment.is_scheduled === 1 ? '정기결제' : '직접 결제');

const getPeriodText = payment => formatDateRange(payment.period_started_on, payment.period_ended_on, '.');

const getFailureText = payment => (payment.failure_code === null ? payment.failure_message : `${payment.failure_message} (${payment.failure_code})`);

const columns = [
    // 결제되지 않은 결제는 결제를 시도한 시각이다
    {key: 'created_at', label: '결제일', width: '140fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(payment.paid_at ?? payment.created_at, '.')}</span>},
    getAdminCenterColumn('170fr'),
    {key: 'period_started_on', label: '이용 기간', width: '190fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{getPeriodText(payment)}</span>},
    {key: 'is_scheduled', label: '구분', width: '90fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{getTypeLabel(payment)}</span>},
    {key: 'card_number', label: '결제 카드', width: '190fr', render: payment => <span className={`block ${tableMainTextClassName}`}>{getCardText(payment)}</span>},
    {key: 'amount', label: '금액', width: '120fr', render: payment => <AdminCellText main={formatWon(payment.amount)} sub={payment.refund_amount === null ? null : `${formatWon(payment.refund_amount)} 환불`}/>},
    {
        key: 'status', label: '상태', width: '110px',
        render: payment => <OwnerDotBadge label={FormatSubscriptionPaymentStatus[payment.status]} tone={subscriptionPaymentStatusTones[payment.status]} className={adminDotBadgeClassName}/>,
    },
];

const panel = {
    title: '이용요금 결제 정보',
    getSubtitle: payment => `${payment.center.name} ${getPeriodText(payment)}`,
    isReadonly: payment => !isRefundable(payment),
    fields: [
        {
            type: 'info', rows: [
                {label: '센터', getValue: payment => payment.center.name},
                {label: '상태', getValue: payment => FormatSubscriptionPaymentStatus[payment.status]},
                {label: '구분', getValue: getTypeLabel},
                {label: '결제 시도', getValue: payment => formatDateTime(payment.created_at, '.')},
                {label: '결제일', getValue: payment => formatDateTime(payment.paid_at, '.'), isHidden: payment => payment.paid_at === null},
                {label: '이용 기간', getValue: getPeriodText},
                {label: '월 이용요금', getValue: payment => formatWon(payment.supply_amount)},
                {label: '부가세', getValue: payment => formatWon(payment.tax_amount)},
                {label: '결제 금액', getValue: payment => formatWon(payment.amount)},
                {label: '결제 카드', getValue: getCardText},
                {label: '카드 승인번호', getValue: payment => payment.card_approval_number, isHidden: payment => payment.card_approval_number === null},
                {label: '주문번호', getValue: payment => payment.order_id},
                {label: '실패 사유', getValue: getFailureText, isHidden: payment => payment.failure_message === null},
                {label: '환불일', getValue: payment => formatDateTime(payment.refunded_at, '.'), isHidden: payment => payment.refunded_at === null},
                {label: '환불 금액', getValue: payment => formatWon(payment.refund_amount), isHidden: payment => payment.refund_amount === null},
                {label: '환불 사유', getValue: payment => payment.refund_reason, isHidden: payment => payment.refund_reason === null},
            ],
        },
        // 전액 환불이 많아 처음 값은 결제 금액이다
        {
            type: 'number', key: 'refund_amount', label: '환불 금액', required: true, suffix: '원', min: 1,
            getItemValue: payment => payment.amount,
            isHidden: payment => !isRefundable(payment),
            hint: '결제 금액까지 입력할 수 있어요. 한 결제는 한 번만 환불할 수 있어요.',
        },
        {type: 'text', key: 'refund_reason', label: '환불 사유', required: true, maxLength: 200, isHidden: payment => !isRefundable(payment)},
    ],
    save: {
        label: '환불',
        getUrl: payment => `${url}/${payment.id}/refund`,
        getConfirm: (payment, {refund_amount: refundAmount}) => ({
            title: `이용요금 ${formatNumber(Number(refundAmount))}원을 환불할까요?`,
            description: `${payment.center.name} 센터가 결제한 카드로 환불되고 되돌릴 수 없어요. 이용 기간은 그대로예요. 이용을 끝내려면 센터 화면에서 해지를 접수해주세요.`,
            isDestructive: true,
        }),
    },
};

function SubscriptionPaymentIndex() {
    return (
        <AdminIndex
            url={url}
            name="이용요금 결제"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: ''}}
            tabs={{key: 'status', label: '결제 상태', items: statusTabs}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '결제일 ↓'},
                {value: 'created_at:asc', label: '결제일 ↑'},
                {value: 'amount:desc', label: '금액 ↓'},
                {value: 'amount:asc', label: '금액 ↑'},
            ]}
            panel={panel}
            emptyText="해당하는 이용요금 결제가 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <SubscriptionPaymentIndex/>
        </Suspense>
    );
}
