'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {addHyphen, formatCenterUserWithContact, formatDate, formatDateTime, formatWon} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 회원권 (회원이 가진 회원권. 고객이 고른 시안 A 의 목록과 수정 패널)
 * 목록: GET /api/admin/memberships (center_id, order_by, order_direction, page). 기본 정렬은 최근 등록순이다
 *   center_user_id(센터 회원) 필터는 모든 센터의 회원 명부를 한 목록에 띄워야 하고 이름이 겹쳐 두지 않았다
 *   started_at, ended_at(종료일 기간)은 목록 부품에 기간 필터가 없어 두지 않았다. 검색어(word)는 API 가 받지 않는다
 * 수정: PATCH /api/admin/memberships/{id} (started_on, ended_on 모두 필수, Y-m-d). 이름, 가격, 결제는 산 때의 값이라 바꾸지 않는다. 등록 API 가 없어 추가 버튼을 두지 않는다
 * 삭제: DELETE /api/admin/memberships (ids). soft delete 이고 막는 조건이 없다. 결제 기록은 남는다
 * 상태 뱃지는 서버가 준 값으로 고른다: 환불(refunded_at), 이용 중(is_active), 만료(remaining_days 가 음수), 나머지는 시작일 전이다
 */

// 결제는 PAID 그대로 대표 매출에 남는다. 환불은 대표가 결제 내역에서 따로 한다
const destroyDescription = '삭제해도 결제 기록은 남고, 결제는 환불되지 않아요.';

// 통합 회원권은 서버가 같은 묶음의 회원권도 같이 지운다 (PHP 응답에는 bundle_id 가 없다)
const bundleDestroyNotice = '통합 회원권은 다른 지점의 회원권도 함께 삭제돼요.';

const membershipStatuses = {
    refunded: {label: '환불', tone: badgeTones.inactive},
    active: {label: '이용 중', tone: badgeTones.success},
    expired: {label: '만료', tone: badgeTones.inactive},
    upcoming: {label: '시작 전', tone: badgeTones.warning},
};

const getMembershipStatus = membership => {
    if (membership.refunded_at !== null) return membershipStatuses.refunded;
    if (membership.is_active === 1) return membershipStatuses.active;
    if (membership.remaining_days < 0) return membershipStatuses.expired;
    return membershipStatuses.upcoming;
};

const formatPeriod = membership => `${formatDate(membership.started_on, '.')} ~ ${formatDate(membership.ended_on, '.')}`;

const columns = [
    {key: 'center_user', label: '회원', width: '170fr', render: membership => <AdminCellText main={membership.center_user.name} sub={addHyphen(membership.center_user.contact)}/>},
    getAdminCenterColumn('130fr'),
    {key: 'name', label: '회원권', width: '180fr', render: membership => <span className={`block ${tableMainTextClassName}`}>{membership.name}</span>},
    {key: 'price', label: '가격', width: '120fr', render: membership => <span className={`block ${tableMainTextClassName}`}>{formatWon(membership.price)}</span>},
    {key: 'period', label: '기간', width: '200fr', render: membership => <span className={`block ${tableMainTextClassName}`}>{formatPeriod(membership)}</span>},
    {
        key: 'status', label: '상태', width: '96px',
        render: membership => {
            const status = getMembershipStatus(membership);
            return <OwnerDotBadge label={status.label} tone={status.tone} className={adminDotBadgeClassName}/>;
        },
    },
];

const panel = {
    title: '회원권 정보',
    getSubtitle: membership => `${membership.center_user.name} 회원 ${membership.name}`,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'date', key: 'started_on', label: '시작일', required: true},
                {type: 'date', key: 'ended_on', label: '종료일', required: true},
            ],
        },
        {
            type: 'info', rows: [
                {label: '회원', getValue: membership => formatCenterUserWithContact(membership.center_user)},
                {label: '센터', getValue: membership => membership.center.name},
                {label: '회원권', getValue: membership => membership.name},
                // 구매한 개월 수다. 아래 시작일, 종료일을 고쳐도 바뀌지 않고 회원앱 회원권 카드에도 이 개월 수가 보인다
                {label: '구매 기간', getValue: membership => `${membership.months}개월`},
                {label: '가격', getValue: membership => formatWon(membership.price)},
                {label: '상태', getValue: membership => getMembershipStatus(membership).label},
                {label: '환불일', getValue: membership => formatDateTime(membership.refunded_at, '.'), isHidden: membership => membership.refunded_at === null},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: membership => ({title: `${membership.center_user.name} 회원의 ${membership.name} 회원권을 삭제할까요?`, description: membership.bundle_id == null ? destroyDescription : `${bundleDestroyNotice} ${destroyDescription}`}),
    },
};

function MembershipIndex() {
    return (
        <AdminIndex
            url="/api/admin/memberships"
            name="회원권"
            unit="건"
            columns={columns}
            initialForm={{center_id: ''}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '등록순 ↓'},
                {value: 'id:asc', label: '등록순 ↑'},
                {value: 'started_on:desc', label: '시작일 ↓'},
                {value: 'started_on:asc', label: '시작일 ↑'},
                {value: 'ended_on:desc', label: '종료일 ↓'},
                {value: 'ended_on:asc', label: '종료일 ↑'},
            ]}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `회원권 ${count}건을 삭제할까요?`, description: `${bundleDestroyNotice} ${destroyDescription}`}),
            }}
            panel={panel}
            emptyText="해당하는 회원권이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <MembershipIndex/>
        </Suspense>
    );
}
