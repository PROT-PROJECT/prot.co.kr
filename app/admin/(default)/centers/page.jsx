'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {getCardText, getLastUsedOn, getSubscriptionBadge} from "@/components/owner/ownerBilling";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatSubscriptionStatus, SubscriptionStatus} from "@/enums/statuses";
import {FormatSubscriptionEndReason} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateRange, formatDateTime, formatNullableContact, formatWon, toSelectOptions} from "@/lib/util/utils";

const beaconReuseDescription = '삭제한 센터의 비콘은 다른 센터에 다시 쓸 수 있어요.';

const blockedDescription = '센터 회원이나 퇴사하지 않은 트레이너가 있으면 삭제할 수 없어요. 탈퇴한 트레이너의 소속도 포함돼서, 트레이너 소속 화면에서 퇴사 처리하거나 삭제해야 해요. 이용요금을 결제하고 있는 센터는 해지를 접수하고 이용이 끝난 뒤에 삭제할 수 있어요.';

const subscriptionStatusFilter = {
    key: 'subscription_status',
    label: '구독 상태',
    allLabel: '구독 상태 전체',
    options: [...toSelectOptions(Object.values(SubscriptionStatus), FormatSubscriptionStatus), {value: 'exempt', label: '결제 없이 이용 중'}],
};

const isPaying = subscription => subscription.is_exempt === 0 && [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE, SubscriptionStatus.CANCEL_RESERVED].includes(subscription.status);

const isCancelable = subscription => subscription.has_confirming_payment === 0 && (subscription.is_exempt === 1 || [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE].includes(subscription.status));

const isEndedByCancel = subscription => subscription.is_exempt === 1 || subscription.is_period_ended === 1;

const formatPeriodDate = date => formatDate(date, '.');

const subscriptionRows = [
    {label: '구독 상태', getValue: subscription => getSubscriptionBadge(subscription).label},
    {label: '결제 금액', getValue: subscription => `매월 ${formatWon(subscription.charge_amount)} (부가세 포함)`, isHidden: subscription => subscription.charge_amount === null || subscription.status === SubscriptionStatus.CANCEL_RESERVED},
    {
        label: '금액 변경',
        getValue: subscription => `지금은 월 ${formatWon(subscription.monthly_price)}이고 ${formatPeriodDate(subscription.scheduled_price_on)} 결제부터 월 ${formatWon(subscription.scheduled_monthly_price)}으로 변경돼요.`,
        isHidden: subscription => subscription.scheduled_price_on === null,
    },
    {label: '이용 기간', getValue: subscription => formatDateRange(subscription.period_started_on, subscription.period_ended_on, '.'), isHidden: subscription => subscription.period_started_on === null},
    {label: '다음 결제일', getValue: subscription => formatPeriodDate(subscription.next_charge_on), isHidden: subscription => subscription.status !== SubscriptionStatus.ACTIVE},
    {label: '다음 재시도일', getValue: subscription => `${formatPeriodDate(subscription.next_charge_on)} (${subscription.remaining_retry_count}번 남음)`, isHidden: subscription => subscription.status !== SubscriptionStatus.PAST_DUE},
    {label: '결제 카드', getValue: getCardText, isHidden: subscription => subscription.card_number === null},
    {label: '실패 사유', getValue: subscription => subscription.failure_message, isHidden: subscription => subscription.failure_message === null},
    {label: '결제 확인', getValue: () => '결제 결과를 확인하고 있어요. 끝날 때까지 이용요금과 해지를 처리할 수 없어요.', isHidden: subscription => subscription.has_confirming_payment === 0},
    {label: '해지 신청일', getValue: subscription => formatDateTime(subscription.cancel_requested_at, '.'), isHidden: subscription => subscription.cancel_requested_at === null},
    {label: '이용 종료일', getValue: subscription => formatPeriodDate(subscription.period_ended_on), isHidden: subscription => subscription.status !== SubscriptionStatus.CANCEL_RESERVED},
    {label: '이용 종료일', getValue: subscription => formatPeriodDate(getLastUsedOn(subscription)), isHidden: subscription => subscription.status !== SubscriptionStatus.ENDED},
    {label: '종료 사유', getValue: subscription => FormatSubscriptionEndReason[subscription.end_reason], isHidden: subscription => subscription.end_reason === null},
    {label: '자동결제 키', getValue: () => '이 서버에 등록되지 않아 월 이용요금을 입력하거나 결제 없이 이용을 끌 수 없어요.', isHidden: subscription => subscription.is_billing_enabled === 1},
].map(row => ({label: row.label, getValue: center => row.getValue(center.subscription), isHidden: center => row.isHidden !== undefined && row.isHidden(center.subscription)}));

const getSaveConfirm = (center, {is_exempt: isExempt, monthly_price: monthlyPrice}) => {
    const {subscription} = center;

    if (isExempt === (subscription.is_exempt === 1)) return null;

    if (!isExempt) {
        return {
            title: `${center.name} 센터의 결제 없이 이용을 끌까요?`,
            description: `대표가 이용요금을 결제할 때까지 대표, 트레이너, 회원 모두 이 센터를 이용할 수 없어요.${monthlyPrice === '' ? ' 월 이용요금을 입력하지 않아서 대표가 결제할 수도 없어요.' : ''}`,
            isDestructive: true,
        };
    }

    if (!isPaying(subscription)) {
        return subscription.card_number === null ? null : {
            title: `${center.name} 센터를 결제 없이 이용으로 변경할까요?`,
            description: '대표가 등록한 카드가 삭제돼요. 나중에 다시 결제를 받으려면 대표가 카드를 새로 등록해야 해요.',
            isDestructive: true,
        };
    }

    return {
        title: `${center.name} 센터를 결제 없이 이용으로 변경할까요?`,
        description: `지금 구독이 끝나고 등록된 카드가 삭제돼요. 이미 결제한 이용요금은 환불되지 않고, 나중에 다시 결제를 받으려면 대표가 카드를 새로 등록해야 해요.${subscription.status === SubscriptionStatus.CANCEL_RESERVED ? ' 해지가 취소되고 회원과 트레이너에게 계속 이용한다고 안내돼요.' : ''}`,
        isDestructive: true,
    };
};

const getCancelConfirm = center => ({
    title: `${center.name} 센터의 해지를 접수할까요?`,
    description: isEndedByCancel(center.subscription)
        ? '접수하는 즉시 이용이 종료돼요. 회원과 트레이너에게 이용 종료와 헬스장 관련 정보의 삭제 예정이 바로 안내되고, 응답하지 않은 PT 예약 신청은 반려되면서 회원이 앱에서 결제한 금액이 전액 환불돼요.'
        : `이미 결제한 ${formatPeriodDate(center.subscription.period_ended_on)}까지 이용하고 다음 결제일부터 결제되지 않아요. 회원과 트레이너에게 이용 종료일과 헬스장 관련 정보의 삭제 예정이 바로 안내돼요. 남은 기간의 이용요금은 자동으로 환불되지 않아요.`,
    isDestructive: true,
});

const getOwnerLabel = center => (center.owner.deleted_at === null ? center.owner.name : `${center.owner.name} (탈퇴)`);

const getFacilitiesLabel = center => (center.facilities.length > 0 ? center.facilities.map(facility => facility.name).join(', ') : EMPTY_CELL_LABEL);

const columns = [
    {key: 'name', label: '센터', width: '260fr', render: center => <AdminCellText main={center.name} sub={center.address}/>},
    {key: 'code', label: '헬스장 코드', width: '100fr', render: center => <span className={`block ${tableMainTextClassName}`}>{center.code}</span>},
    {key: 'contact', label: '연락처', width: '140fr', render: center => <span className={`block ${tableMainTextClassName}`}>{formatNullableContact(center.contact)}</span>},
    {
        key: 'subscription', label: '구독 상태', width: '136px',
        render: center => <OwnerDotBadge {...getSubscriptionBadge(center.subscription)} className={adminDotBadgeClassName}/>,
    },
    {key: 'beacon_major', label: '비콘', width: '220fr', render: center => <AdminCellText main={center.beacon_uuid === null ? EMPTY_CELL_LABEL : center.beacon_uuid} sub={center.beacon_major === null ? null : `번호 ${center.beacon_major}`}/>},
    {key: 'created_at', label: '가입일', width: '110fr', render: center => <span className={`block ${tableMainTextClassName}`}>{formatDate(center.created_at, '.')}</span>},
];

const panel = {
    title: '센터 정보',
    getSubtitle: center => center.name,
    fields: [
        {type: 'text', key: 'name', label: '센터 이름', required: true, maxLength: 50},
        {type: 'businessNumber', key: 'business_number', label: '사업자 등록번호', required: true},
        {type: 'contact', key: 'contact', label: '연락처'},
        {type: 'text', key: 'address', label: '주소', required: true, maxLength: 255},
        {
            type: 'pair', fields: [
                {type: 'number', key: 'latitude', label: '위도', min: -90, max: 90, step: 'any', hint: '주소를 바꾸면 위도, 경도도 같이 고쳐주세요.'},
                {type: 'number', key: 'longitude', label: '경도', min: -180, max: 180, step: 'any'},
            ],
        },
        {type: 'textarea', key: 'introduction', label: '센터 소개', maxLength: 1000},
        {type: 'text', key: 'beacon_uuid', label: '비콘 UUID', maxLength: 36, hint: '센터에 둔 비콘의 UUID예요 (예: FDA50693-A4E2-4FB1-AFCF-C6EB07647825). 입력하면 이 센터 회원은 앱 비콘으로만 체크인하고 체크인 QR 로는 체크인할 수 없어요. 비우면 체크인 QR 로 체크인해요.'},
        {type: 'number', key: 'beacon_major', label: '비콘 번호', min: 0, max: 65535, hint: '비콘의 major 값이에요 (0부터 65535). 같은 UUID 를 쓰는 다른 센터가 있으면 번호를 다르게 넣어주세요. 비우면 이 UUID 비콘을 모두 받아요.'},
        {type: 'readonly', label: '헬스장 코드', getValue: center => center.code, hint: '헬스장 코드는 대표 로그인에 쓰는 값이라 바꿀 수 없어요.'},
        {
            type: 'number', key: 'monthly_price', label: '월 이용요금 (부가세 별도)', suffix: '원', min: 100, step: 100,
            getItemValue: ({subscription}) => subscription.scheduled_monthly_price ?? subscription.monthly_price,
            isSentOnlyWhenChanged: true,
            hint: '센터가 프로티에 매월 결제하는 금액이에요. 저장하면 대표에게 문자로 안내돼요. 결제하고 있는 센터는 30일 뒤부터 처음 오는 결제일에 변경된 금액으로 결제돼요.',
        },
        {
            type: 'switch', key: 'is_exempt', label: '결제 없이 이용',
            getItemValue: ({subscription}) => subscription.is_exempt,
            isSentOnlyWhenChanged: true,
            hint: '이용 중인 센터에 이용요금을 받으시려면 끄지 말고 월 이용요금만 입력해주세요. 대표가 첫 결제를 마치면 자동으로 꺼져요.',
        },
        {type: 'info', label: '구독 정보', rows: subscriptionRows},
        {
            type: 'info', rows: [
                {label: '대표', getValue: getOwnerLabel},
                {label: '대표 휴대폰', getValue: center => addHyphen(center.owner.contact)},
                {label: '편의시설', getValue: getFacilitiesLabel},
                {label: '가입일', getValue: center => formatDateTime(center.created_at, '.')},
            ],
        },
    ],
    save: {getConfirm: getSaveConfirm},
    secondaryAction: {
        getLabel: () => '해지 접수',
        isHidden: center => !isCancelable(center.subscription),
        getUrl: center => `/api/admin/centers/${center.id}/subscription/cancel`,
        getPayload: () => ({}),
        getConfirm: getCancelConfirm,
    },
    destroy: {
        label: '삭제',
        getConfirm: center => ({title: `${center.name} 센터를 삭제할까요?`, description: `${blockedDescription} ${beaconReuseDescription}`}),
    },
};

function CenterIndex() {
    return (
        <AdminIndex
            url="/api/admin/centers"
            name="센터"
            unit="곳"
            columns={columns}
            initialForm={{subscription_status: ''}}
            filters={[subscriptionStatusFilter]}
            sorts={[
                {value: '', label: '가입일 ↓'},
                {value: 'created_at:asc', label: '가입일 ↑'},
                {value: 'name:asc', label: '이름 ↑'},
                {value: 'name:desc', label: '이름 ↓'},
            ]}
            searchLabel="센터 이름, 헬스장 코드 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `센터 ${count}곳을 삭제할까요?`, description: `${blockedDescription} 그런 센터가 하나라도 있으면 모두 삭제하지 않아요. ${beaconReuseDescription}`}),
            }}
            panel={panel}
            emptyText="해당하는 센터가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <CenterIndex/>
        </Suspense>
    );
}
