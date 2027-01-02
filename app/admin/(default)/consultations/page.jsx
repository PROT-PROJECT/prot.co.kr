'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {ConsultationStatus, FormatConsultationStatus} from "@/enums/statuses";
import {ConsultationPurpose, FormatConsultationPurpose} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime, formatNullableDateTime, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const destroyDescription = '삭제한 상담 신청은 되돌릴 수 없어요.';

// 미응답은 처리할 일이라 경고 색, 수락은 성공 색, 반려는 회색이다
const statusBadgeTones = {
    [ConsultationStatus.PENDING]: badgeTones.warning,
    [ConsultationStatus.ACCEPTED]: badgeTones.success,
    [ConsultationStatus.REJECTED]: badgeTones.inactive,
    [ConsultationStatus.CANCELED]: badgeTones.inactive,
};

// 관리자 서버는 CANCELED 로 거르거나 저장하지 않아 탭과 수정 선택지에서는 빼고, 취소된 상담은 고치지 못하게 읽기 전용으로 둔다
const statusOptions = toSelectOptions(Object.values(ConsultationStatus).filter(status => status !== ConsultationStatus.CANCELED), FormatConsultationStatus);
const isCanceled = consultation => consultation?.status === ConsultationStatus.CANCELED;

const purposeOptions = toSelectOptions(Object.values(ConsultationPurpose), FormatConsultationPurpose);

const columns = [
    {key: 'center_user', label: '회원', width: '150fr', render: consultation => <AdminCellText main={consultation.center_user.name} sub={addHyphen(consultation.center_user.contact)}/>},
    {key: 'purpose', label: '방문 목적', width: '100fr', render: consultation => <span className={`block ${tableMainTextClassName}`}>{FormatConsultationPurpose[consultation.purpose]}</span>},
    {key: 'visited_at', label: '방문 일시', width: '150fr', render: consultation => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(consultation.visited_at, '.')}</span>},
    {
        key: 'description', label: '요청 사항', width: '260fr',
        render: consultation => <span className={`block ${tableMainTextClassName} ${consultation.description === null ? tertiaryTextClassName : ''}`}>{consultation.description ?? EMPTY_CELL_LABEL}</span>,
    },
    {key: 'created_at', label: '신청일', width: '100fr', render: consultation => <span className={`block ${tableMainTextClassName}`}>{formatDate(consultation.created_at, '.')}</span>},
    {
        key: 'status', label: '상태', width: '96px',
        render: consultation => <OwnerDotBadge label={FormatConsultationStatus[consultation.status]} tone={statusBadgeTones[consultation.status]} className={adminDotBadgeClassName}/>,
    },
];

const panel = {
    title: '상담 신청 정보',
    getSubtitle: consultation => `${consultation.center_user.name} 회원`,
    isReadonly: isCanceled,
    fields: [
        {
            type: 'info', rows: [
                {label: '휴대폰', getValue: consultation => addHyphen(consultation.center_user.contact)},
                {label: '신청일', getValue: consultation => formatDateTime(consultation.created_at, '.')},
                {label: '응답일', getValue: consultation => formatNullableDateTime(consultation.answered_at)},
            ],
        },
        {type: 'select', key: 'status', label: '상태', required: true, options: statusOptions, isHidden: isCanceled, hint: '상태를 바꿔도 회원에게 알림이 가지 않고 응답일은 바뀌지 않아요.'},
        {type: 'readonly', label: '상태', getValue: consultation => FormatConsultationStatus[consultation.status], isHidden: consultation => !isCanceled(consultation)},
        {type: 'select', key: 'purpose', label: '방문 목적', required: true, options: purposeOptions},
        {type: 'datetime', key: 'visited_at', label: '방문 일시', required: true, hint: '상담 시간이나 다른 신청과 겹쳐도 저장돼요.'},
        {type: 'textarea', key: 'description', label: '요청 사항', maxLength: 200},
        // 대표 반려와 같이 반려는 사유가 있어야 한다 (서버 required_if). 칸의 필수 표시는 상태를 보고 바꿀 수 없어 안내로 적는다
        {type: 'textarea', key: 'reject_reason', label: '반려 사유', maxLength: 200, hint: '반려로 바꾸면 꼭 넣어야 해요.'},
    ],
    destroy: {
        label: '삭제',
        getConfirm: consultation => ({title: `${consultation.center_user.name} 회원의 상담 신청을 삭제할까요?`, description: destroyDescription}),
    },
};

function ConsultationIndex() {
    return (
        <AdminIndex
            url="/api/admin/consultations"
            name="상담 신청"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: '', purpose: ''}}
            tabs={{key: 'status', label: '상담 상태', items: [{value: '', label: '전체'}, ...statusOptions]}}
            filters={[
                adminCenterFilter,
                {key: 'purpose', label: '방문 목적', allLabel: '방문 목적 전체', options: purposeOptions},
            ]}
            sorts={[
                {value: '', label: '신청일 ↓'},
                {value: 'created_at:asc', label: '신청일 ↑'},
                {value: 'visited_at:desc', label: '방문 일시 ↓'},
                {value: 'visited_at:asc', label: '방문 일시 ↑'},
                {value: 'answered_at:desc', label: '응답일 ↓'},
            ]}
            searchLabel="정확한 회원 이름 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `상담 신청 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 상담 신청이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <ConsultationIndex/>
        </Suspense>
    );
}
