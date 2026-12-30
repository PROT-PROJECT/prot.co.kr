'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPtProductType} from "@/enums/types";
import {addHyphen, formatCenterUserWithContact, formatDate, formatDateTime, formatWon} from "@/lib/util/utils";
import {adminCenterFilter, adminTrainerFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 PT 이용권 (회원이 가진 PT 이용권. 고객이 고른 시안 A 의 목록과 수정 패널)
 * 목록: GET /api/admin/pt-tickets (center_id, trainer_id, order_by, order_direction, page). 기본 정렬은 최근 등록순이다
 *   center_user_id(센터 회원) 필터는 모든 센터의 회원 명부를 한 목록에 띄워야 하고 이름이 겹쳐 두지 않았다
 *   started_at, ended_at(만료일 기간)은 목록 부품에 기간 필터가 없어 두지 않았다. 검색어(word)는 API 가 받지 않는다
 *   트레이너 필터는 트레이너 목록 API 가 탈퇴하지 않은 트레이너만 줘서 탈퇴한 트레이너의 이용권은 고를 수 없다
 * 수정: PATCH /api/admin/pt-tickets/{id} (started_on, expired_on 모두 필수, Y-m-d). 이름, 횟수, 가격, 담당 트레이너, 결제는 바꾸지 않는다. 등록 API 가 없어 추가 버튼을 두지 않는다
 *   새 기간 밖에 예정 수업이 남으면 서버가 거절한다 (기간이 지나도 그 수업은 트레이너가 그대로 시작한다)
 * 삭제: DELETE /api/admin/pt-tickets (ids). soft delete 이고 수업과 결제 기록은 남는다. 예정, 진행 중 수업이 있는 이용권은 서버가 거절한다 (고른 것 중 하나라도 있으면 하나도 지우지 않는다)
 *   결제는 환불되지 않아 대표가 결제 내역에서 따로 환불한다
 * 남은 횟수, 사용 횟수는 서버가 준 remaining_count, used_count 를 그대로 쓴다. 상태 값이 응답에 없어 상태 칸 대신 기간 칸 아래에 환불일을 둔다
 */

const destroyDescription = '예정된 수업이 있는 이용권은 삭제할 수 없어요. 지난 수업과 결제 기록은 남고, 결제는 환불되지 않아요.';

// 기간 없는 이용권은 서버가 만료일 9999-12-31 로 준다
// ponytail: lib/util/ptPeriod.js(PT 기간 작업)가 머지되면 그 hasNoEnd 로 바꾼다
const formatPeriod = ptTicket => `${formatDate(ptTicket.started_on, '.')} ~ ${String(ptTicket.expired_on).startsWith('9999') ? '기간 없음' : formatDate(ptTicket.expired_on, '.')}`;

const getRefundLabel = ptTicket => (ptTicket.refunded_at === null ? null : `${formatDate(ptTicket.refunded_at, '.')} 환불`);

const columns = [
    {key: 'center_user', label: '회원', width: '160fr', render: ptTicket => <AdminCellText main={ptTicket.center_user.name} sub={addHyphen(ptTicket.center_user.contact)}/>},
    getAdminCenterColumn('120fr'),
    {key: 'trainer', label: '트레이너', width: '110fr', render: ptTicket => <span className={`block ${tableMainTextClassName}`}>{ptTicket.trainer.name}</span>},
    {key: 'name', label: '이용권', width: '180fr', render: ptTicket => <AdminCellText main={ptTicket.name} sub={FormatPtProductType[ptTicket.type]}/>},
    {key: 'remaining_count', label: '남은 횟수', width: '100fr', render: ptTicket => <span className={`block ${tableMainTextClassName}`}>{ptTicket.remaining_count} / {ptTicket.lesson_count}회</span>},
    {key: 'period', label: '기간', width: '200fr', render: ptTicket => <AdminCellText main={formatPeriod(ptTicket)} sub={getRefundLabel(ptTicket)}/>},
];

const panel = {
    title: 'PT 이용권 정보',
    getSubtitle: ptTicket => `${ptTicket.center_user.name} 회원 ${ptTicket.name}`,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'date', key: 'started_on', label: '시작일', required: true},
                {type: 'date', key: 'expired_on', label: '만료일', required: true, hint: '예정된 수업이 기간 밖으로 나가면 바꿀 수 없어요.'},
            ],
        },
        {
            type: 'info', rows: [
                {label: '회원', getValue: ptTicket => formatCenterUserWithContact(ptTicket.center_user)},
                {label: '센터', getValue: ptTicket => ptTicket.center.name},
                {label: '트레이너', getValue: ptTicket => ptTicket.trainer.name},
                {label: '이용권', getValue: ptTicket => ptTicket.name},
                {label: '종류', getValue: ptTicket => FormatPtProductType[ptTicket.type]},
                {label: '레슨', getValue: ptTicket => `${ptTicket.lesson_count}회 (1회 ${ptTicket.lesson_minutes}분)`},
                {label: '사용 횟수', getValue: ptTicket => `${ptTicket.used_count}회`},
                {label: '남은 횟수', getValue: ptTicket => `${ptTicket.remaining_count}회`},
                {label: '가격', getValue: ptTicket => formatWon(ptTicket.price)},
                {label: '환불일', getValue: ptTicket => formatDateTime(ptTicket.refunded_at, '.'), isHidden: ptTicket => ptTicket.refunded_at === null},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: ptTicket => ({title: `${ptTicket.center_user.name} 회원의 ${ptTicket.name} 이용권을 삭제할까요?`, description: destroyDescription}),
    },
};

function PtTicketIndex() {
    return (
        <AdminIndex
            url="/api/admin/pt-tickets"
            name="PT 이용권"
            unit="건"
            columns={columns}
            initialForm={{center_id: '', trainer_id: ''}}
            filters={[
                adminCenterFilter,
                adminTrainerFilter,
            ]}
            sorts={[
                {value: '', label: '등록순 ↓'},
                {value: 'id:asc', label: '등록순 ↑'},
                {value: 'started_on:desc', label: '시작일 ↓'},
                {value: 'started_on:asc', label: '시작일 ↑'},
                {value: 'expired_on:desc', label: '만료일 ↓'},
                {value: 'expired_on:asc', label: '만료일 ↑'},
            ]}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `PT 이용권 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 PT 이용권이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <PtTicketIndex/>
        </Suspense>
    );
}
