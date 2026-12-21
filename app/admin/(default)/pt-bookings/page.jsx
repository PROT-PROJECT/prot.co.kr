'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPtBookingStatus, PtBookingStatus} from "@/enums/statuses";
import {FormatPtPurpose, PtPurpose} from "@/enums/types";
import {addHyphen, formatDate, formatDateTime, formatNullableDateTime, formatScheduledTime, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const destroyDescription = '수업이 생긴 예약은 삭제할 수 없어요. 삭제한 예약은 되돌릴 수 없어요.';

const statusBadgeTones = {
    [PtBookingStatus.PENDING]: badgeTones.warning,
    [PtBookingStatus.ACCEPTED]: badgeTones.success,
    [PtBookingStatus.REJECTED]: badgeTones.inactive,
    [PtBookingStatus.CANCELED]: badgeTones.inactive,
};

const purposeOptions = toSelectOptions(Object.values(PtPurpose), FormatPtPurpose);

const columns = [
    {key: 'center_user', label: '회원', width: '140fr', render: booking => <AdminCellText main={booking.center_user.name} sub={addHyphen(booking.center_user.contact)}/>},
    getAdminCenterColumn('130fr'),
    {key: 'trainer', label: '트레이너', width: '110fr', render: booking => <span className={`block ${tableMainTextClassName}`}>{booking.trainer.name}</span>},
    {key: 'product_name', label: '상품', width: '170fr', render: booking => <AdminCellText main={booking.product_name} sub={`${booking.lesson_minutes}분`}/>},
    {key: 'scheduled_started_at', label: '예약 일시', width: '190fr', render: booking => <span className={`block ${tableMainTextClassName}`}>{formatScheduledTime(booking)}</span>},
    {key: 'created_at', label: '신청일', width: '100fr', render: booking => <span className={`block ${tableMainTextClassName}`}>{formatDate(booking.created_at, '.')}</span>},
    {
        key: 'status', label: '상태', width: '96px',
        render: booking => <OwnerDotBadge label={FormatPtBookingStatus[booking.status]} tone={statusBadgeTones[booking.status]} className={adminDotBadgeClassName}/>,
    },
];

const isAccepted = booking => booking.status === PtBookingStatus.ACCEPTED;

const panel = {
    title: 'PT 예약 정보',
    getSubtitle: booking => `${booking.center_user.name} 회원`,
    fields: [
        {
            type: 'info', rows: [
                {label: '상태', getValue: booking => FormatPtBookingStatus[booking.status]},
                {label: '센터', getValue: booking => booking.center.name},
                {label: '트레이너', getValue: booking => booking.trainer.name},
                {label: '상품', getValue: booking => `${booking.product_name} (${booking.lesson_minutes}분)`},
                {label: '예약 일시', getValue: formatScheduledTime},
                {label: '신청일', getValue: booking => formatDateTime(booking.created_at, '.')},
                {label: '응답일', getValue: booking => formatNullableDateTime(booking.responded_at)},
                {label: '취소일', getValue: booking => formatNullableDateTime(booking.canceled_at), isHidden: booking => booking.canceled_at === null},
                {label: '예약 변경일', getValue: booking => formatNullableDateTime(booking.rescheduled_at), isHidden: booking => booking.rescheduled_at === null},
            ],
        },
        {type: 'checkboxes', key: 'purposes', label: '운동 목적', options: purposeOptions},
        {type: 'textarea', key: 'description', label: '요청 사항', maxLength: 200},
    ],
    destroy: {
        label: '삭제',
        isHidden: isAccepted,
        getConfirm: booking => ({title: `${booking.center_user.name} 회원의 PT 예약을 삭제할까요?`, description: destroyDescription}),
    },
};

function PtBookingIndex() {
    return (
        <AdminIndex
            url="/api/admin/pt-bookings"
            name="PT 예약"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: ''}}
            tabs={{
                key: 'status',
                label: '예약 상태',
                items: [{value: '', label: '전체'}, ...toSelectOptions(Object.values(PtBookingStatus), FormatPtBookingStatus)],
            }}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '신청일 ↓'},
                {value: 'created_at:asc', label: '신청일 ↑'},
                {value: 'scheduled_started_at:desc', label: '예약 일시 ↓'},
                {value: 'scheduled_started_at:asc', label: '예약 일시 ↑'},
                {value: 'responded_at:desc', label: '응답일 ↓'},
            ]}
            bulkDestroy={{
                label: '삭제',
                isHidden: form => form.status === PtBookingStatus.ACCEPTED,
                getConfirm: count => ({title: `PT 예약 ${count}건을 삭제할까요?`, description: '고른 예약 중 하나라도 수업이 생겼으면 아무것도 삭제하지 않아요. 삭제한 예약은 되돌릴 수 없어요.'}),
            }}
            panel={panel}
            emptyText="해당하는 PT 예약이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <PtBookingIndex/>
        </Suspense>
    );
}
