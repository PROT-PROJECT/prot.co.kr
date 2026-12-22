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

/*
 * 관리자 센터 (고객이 고른 시안 A 의 목록과 센터 정보 패널. 회원 화면과 같은 짜임)
 * 목록: GET /api/admin/centers (word, subscription_status, order_by, order_direction, page). 지운 센터는 오지 않는다. 검색어는 센터 이름과 헬스장 코드에서 찾는다
 *   목록 응답에는 대표(owner)가 없어 대표는 패널에서만 보여 준다. 정렬은 서버가 받는 id, name, created_at 중 가입일과 이름만 둔다
 * 수정: PATCH /api/admin/centers/{id} (name, business_number, contact, address, latitude, longitude, introduction, beacon_uuid, beacon_major)
 *   서버는 보낸 칸만 바꾸지만 고칠 수 있는 칸을 모두 두어 지금 값을 그대로 다시 보낸다. 헬스장 코드는 대표 로그인에 쓰는 값이라 서버가 받지 않아 값만 보여 준다
 *   연락처는 서버가 숫자만 저장한다(Center::setContactAttribute). 입력칸(ContactInput)은 하이픈을 붙여 보여 주고 숫자만 보낸다. 사업자 등록번호도 같다(BusinessNumberInput)
 *   위도, 경도는 소수라 숫자 칸에 step any 를 준다. 둘 중 하나만 적으면 서버가 거절한다(required_with)
 *   체크인 비콘은 센터 비콘 UUID 와 번호(major)다. UUID 가 없는 센터는 비콘으로 체크인하지 않는다. 서버가 UUID 를 대문자로 저장한다
 *   UUID 가 있는 센터는 앱 비콘으로만 체크인하고 서버가 체크인 QR 입장을 거절한다. 체크인 QR 은 UUID 가 없는 센터만 쓴다 (사용자 지시 12-11)
 *   번호는 비울 수 있고(그 UUID 비콘 모두), UUID 없이 번호만 넣으면 서버가 '비콘 번호는 비콘 UUID 와 같이 넣어주세요.' 로 거절한다
 *   다른 센터(지운 센터 포함)와 비콘이 겹치면(UUID 가 같고 번호가 같거나 한쪽이 비었음) 서버가 '다른 센터가 쓰고 있는 비콘입니다.' 로 거절한다
 *   로고, 사진, 운영 시간, 편의시설은 관리자 수정 API 가 받지 않는다
 * 이용요금 구독: 센터가 프로티에 내는 월 이용요금이다 (고객 답 12-14, 설계서 17 이용요금.md). 월 금액(monthly_price)과 결제 없이 이용(is_exempt)은 위 수정 API 가 같이 받고 나머지는 값만 보여준다
 *   두 칸은 바꿨을 때만 보낸다. 패널을 열어둔 사이 대표가 첫 결제를 마치면 결제 없이 이용이 꺼지는데, 처음 받은 값을 그대로 보내면 다시 켜져 구독이 끝난다
 *   금액 변경을 예약한 센터는 월 이용요금 칸에 예약한 금액을 보여준다. 지금 금액으로 되돌려 저장하면 예약이 취소된다
 *   결제 없이 이용을 끄거나, 결제하고 있는 센터에서 켜면 저장하기 전에 확인을 받는다
 *   자동결제 키가 없는 서버는 금액 입력과 결제 없이 이용 끄기를 서버가 거절한다
 * 해지 접수: PATCH /api/admin/centers/{id}/subscription/cancel. 이메일이나 전화로 받은 해지 신청이다 (이용약관 제9조 1항). 대표가 대표 웹에서 신청한 해지와 같게 처리한다
 * 삭제: DELETE /api/admin/centers (ids). soft delete. 고른 센터 중 하나라도 센터 회원이나 퇴사하지 않은 트레이너 소속이 있으면 하나도 지우지 않고 거절한다
 *   지운 센터의 비콘 UUID 와 번호는 다른 센터에 다시 줄 수 있게 서버가 비운다
 *   이용요금을 결제하고 있는 센터도 서버가 지우지 않는다
 */

const beaconReuseDescription = '삭제한 센터의 비콘은 다른 센터에 다시 쓸 수 있어요.';

// 관리자가 탈퇴 처리한 트레이너의 소속은 근무중으로 남아(정해야할것 16-10) 센터 삭제를 막는다. 트레이너 목록에는 보이지 않아 트레이너 소속 화면에서 정리하라고 알린다
const blockedDescription = '센터 회원이나 퇴사하지 않은 트레이너가 있으면 삭제할 수 없어요. 탈퇴한 트레이너의 소속도 포함돼서, 트레이너 소속 화면에서 퇴사 처리하거나 삭제해야 해요. 이용요금을 결제하고 있는 센터는 해지를 접수하고 이용이 끝난 뒤에 삭제할 수 있어요.';

// 구독 상태 필터. 결제 없이 이용하는 센터(exempt, 백엔드 CenterSubscription::EXEMPT_FILTER)는 구독 상태로 거르면 빠진다
const subscriptionStatusFilter = {
    key: 'subscription_status',
    label: '구독 상태',
    allLabel: '구독 상태 전체',
    options: [...toSelectOptions(Object.values(SubscriptionStatus), FormatSubscriptionStatus), {value: 'exempt', label: '결제 없이 이용 중'}],
};

// 매달 결제하고 있는 센터인지 (백엔드 CenterSubscription::isPaying)
const isPaying = subscription => subscription.is_exempt === 0 && [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE, SubscriptionStatus.CANCEL_RESERVED].includes(subscription.status);

// 해지를 접수할 수 있는 센터인지 (백엔드 CenterSubscription::getCancelRejectedMessage)
const isCancelable = subscription => subscription.has_confirming_payment === 0 && (subscription.is_exempt === 1 || [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE].includes(subscription.status));

// 접수하는 즉시 이용이 끝나는 해지인지 (결제 없이 이용하는 센터, 결제한 이용 기간이 지나 다시 결제하는 중인 센터)
const isEndedByCancel = subscription => subscription.is_exempt === 1 || subscription.is_period_ended === 1;

const formatPeriodDate = date => formatDate(date, '.');

// 구독 정보 줄. 값이 없는 줄은 숨긴다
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

// 저장하기 전에 묻는 확인. 결제 없이 이용을 끄면 이용이 멈추고, 켜면 등록된 카드가 삭제되고 결제하고 있는 센터는 구독도 끝나서 묻는다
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

    // 첫 결제가 거절되어 카드만 남은 도입 대기 센터도 카드가 삭제된다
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
                // 대표 설정 화면은 주소가 저장된 값과 같으면 좌표를 다시 찾지 않아서(정해야할것 00-6) 관리자가 주소만 바꾸면 지도와 거리가 예전 위치로 남는다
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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <CenterIndex/>
        </Suspense>
    );
}
