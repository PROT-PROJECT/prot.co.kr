'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {addHyphen, formatCenterUserWithContact, formatDate, formatDateTime, formatWon} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const destroyDescription = '삭제해도 결제 기록은 남고, 결제는 환불되지 않아요.';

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
                {label: '구매 기간', getValue: membership => `${membership.months}개월`},
                {label: '가격', getValue: membership => formatWon(membership.price)},
                {label: '상태', getValue: membership => getMembershipStatus(membership).label},
                {label: '환불일', getValue: membership => formatDateTime(membership.refunded_at, '.'), isHidden: membership => membership.refunded_at === null},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: membership => ({title: `${membership.center_user.name} 회원의 ${membership.name} 회원권을 삭제할까요?`, description: destroyDescription}),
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
                getConfirm: count => ({title: `회원권 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 회원권이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <MembershipIndex/>
        </Suspense>
    );
}
