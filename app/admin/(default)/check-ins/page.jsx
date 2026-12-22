'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime, formatHourMinutes, formatNullableDateTime} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 체크인 (고객이 고른 시안 A 의 목록과 체크인 정보 패널. 회원 화면과 같은 짜임)
 * 체크인은 센터 회원 한 명의 하루 출석이다. 회원앱 비콘 체크인으로 생겨 등록이 없다
 * 목록: GET /api/admin/check-ins (center_id, order_by, order_direction, page). 검색어(word)를 받지 않아 검색칸을 두지 않았다
 *   응답에 센터(center_id, center)가 없어 센터 칸을 두지 않고 센터 고르기로만 거른다
 *   정렬은 서버가 받는 id, checked_in_at 중 입장 시각만 둔다. 기본 정렬은 행이 생긴 순(created_at)이고 created_at 은 응답에 없다
 *   퇴장 전 체크인은 퇴장 시각과 머문 시간이 null 이다. 퇴장은 회원이 운동을 끝낸 시각으로 남는다 (사용자 결정 12-15)
 *   운동을 끝내지 않아 입장 6시간 뒤 서버가 채운 자동 퇴장(is_auto_checked_out 1)은 퇴장 시각 뒤에 '(자동)' 을 붙이고, 실제로 나간 시각이 아니라서 머문 시간은 서버가 null 로 준다 (사용자 결정 12-10)
 *   자동 퇴장 시각을 그대로 두고 저장하면 자동 퇴장으로 남고, 고치면 관리자가 넣은 퇴장이 된다
 *   비우면 퇴장 전이 되고, 입장 6시간이 지난 체크인이면 10분 안에 서버가 다시 자동 퇴장으로 채운다
 * 수정: PATCH /api/admin/check-ins/{id} (checked_in_at, checked_out_at). 퇴장 시각은 보내지 않으면 서버가 비우므로 고칠 수 있는 칸으로 두어 지금 값을 다시 보낸다
 *   입장한 날은 서버가 입장 시각의 날짜로 다시 채운다. 같은 회원의 그날 체크인이 이미 있으면 '그날 출석 기록이 이미 있습니다.' 로 거절한다
 *   시각 칸은 분까지라 저장하면 초는 00 이 된다
 * 삭제: DELETE /api/admin/check-ins (ids). 행을 지우고(soft delete 아님) 막는 조건이 없다
 * 회원(center_user_id)과 입장한 날 기간(started_at, ended_at) 조건은 목록 부품에 그 필터와 기간 칸이 없어 두지 않았다
 */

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
                // 자동 퇴장은 퇴장 시각이 있어도 머문 시간이 비어서 까닭을 같이 보여준다 (입장 시각만 고치면 6시간이 아닐 수 있어 시간은 쓰지 않는다)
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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <CheckInIndex/>
        </Suspense>
    );
}
