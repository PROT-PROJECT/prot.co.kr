'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime, formatHourMinutes, formatNullableDateTime} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const destroyDescription = '삭제한 체크인 기록은 되돌릴 수 없어요.';

const getDurationLabel = checkIn => (checkIn.duration_minutes === null ? EMPTY_CELL_LABEL : formatHourMinutes(checkIn.duration_minutes));

const getCheckOutLabel = checkIn => (checkIn.is_auto_checked_out === 1 ? `${formatNullableDateTime(checkIn.checked_out_at)} (자동)` : formatNullableDateTime(checkIn.checked_out_at));

const columns = [
    {key: 'center_user', label: '회원', width: '220fr', render: checkIn => <AdminCellText main={checkIn.center_user.name} sub={addHyphen(checkIn.center_user.contact)}/>},
    {key: 'checked_in_at', label: '입장 시각', width: '150fr', render: checkIn => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(checkIn.checked_in_at, '.')}</span>},
    {key: 'checked_out_at', label: '퇴장 시각', width: '150fr', render: checkIn => <span className={`block ${tableMainTextClassName}`}>{getCheckOutLabel(checkIn)}</span>},
    {key: 'duration_minutes', label: '머문 시간', width: '110fr', render: checkIn => <span className={`block ${tableMainTextClassName}`}>{getDurationLabel(checkIn)}</span>},
];

const panel = {
    title: '체크인 정보',
    getSubtitle: checkIn => `${checkIn.center_user.name} 회원`,
    fields: [
        {type: 'datetime', key: 'checked_in_at', label: '입장 시각', required: true, hint: '같은 회원은 하루에 한 번만 체크인할 수 있어요.'},
        {type: 'datetime', key: 'checked_out_at', label: '퇴장 시각', hint: '퇴장 전이면 비워두세요. 입장 시각과 같거나 뒤여야 해요.'},
        {
            type: 'info', rows: [
                {label: '회원', getValue: checkIn => checkIn.center_user.name},
                {label: '휴대폰', getValue: checkIn => addHyphen(checkIn.center_user.contact)},
                {label: '머문 시간', getValue: getDurationLabel},
                {label: '퇴장', getValue: () => '자동 퇴장 (실제로 나간 시각이 아니에요)', isHidden: checkIn => checkIn.is_auto_checked_out !== 1},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: checkIn => ({title: `${checkIn.center_user.name} 회원의 ${formatDate(checkIn.checked_in_on, '.')} 체크인을 삭제할까요?`, description: destroyDescription}),
    },
};

function CheckInIndex() {
    return (
        <AdminIndex
            url="/api/admin/check-ins"
            name="체크인"
            unit="건"
            columns={columns}
            initialForm={{center_id: ''}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '최근 등록순'},
                {value: 'checked_in_at:desc', label: '입장 시각 ↓'},
                {value: 'checked_in_at:asc', label: '입장 시각 ↑'},
            ]}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `체크인 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 체크인이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <CheckInIndex/>
        </Suspense>
    );
}
