'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPtProductType} from "@/enums/types";
import {addHyphen, formatCenterUserWithContact, formatDate, formatDateTime, formatWon} from "@/lib/util/utils";
import {adminCenterFilter, adminTrainerFilter} from "@/components/admin/adminFilters";

const destroyDescription = '예정된 수업이 있는 이용권은 삭제할 수 없어요. 지난 수업과 결제 기록은 남고, 결제는 환불되지 않아요.';

const formatPeriod = ptTicket => `${formatDate(ptTicket.started_on, '.')} ~ ${formatDate(ptTicket.expired_on, '.')}`;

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

export default function Page() {
    return (
        <Suspense>
            <PtTicketIndex/>
        </Suspense>
    );
}
