'use client';

import {Suspense} from "react";
import Img from "@/components/Img";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import AdminCaseAccess, {adminAssigneeColumn} from "@/components/admin/AdminCaseAccess";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatInquiryStatus, InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType, InquiryType} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminAssigneeFilter, adminCenterFilter} from "@/components/admin/adminFilters";

const titleMaxLength = 50;
const descriptionMaxLength = 1000;
const answerMaxLength = 1000;

const typeOptions = toSelectOptions(Object.values(InquiryType), FormatInquiryType);

const destroyDescription = '삭제한 문의와 첨부 사진은 되돌릴 수 없어요.';

const statusBadgeTones = {
    [InquiryStatus.PENDING]: badgeTones.warning,
    [InquiryStatus.ANSWERED]: badgeTones.success,
};

const isAnonymous = inquiry => inquiry.is_anonymous === 1;

const getUserLabel = inquiry => (isAnonymous(inquiry) ? `${inquiry.center_user.name} (익명)` : inquiry.center_user.name);

const isOpenCase = inquiry => inquiry.answered_at === null;

// 서버는 원문을 열람하기 전에는 내용과 답변을 null 로 내려준다
const isContentHidden = inquiry => inquiry.description === null;

const columns = [
    {key: 'title', label: '문의', width: '280fr', render: inquiry => <AdminCellText main={inquiry.title} sub={FormatInquiryType[inquiry.type]}/>},
    {key: 'center_user', label: '회원', width: '130fr', render: inquiry => <span className={`block ${tableMainTextClassName}`}>{getUserLabel(inquiry)}</span>},
    adminAssigneeColumn,
    {key: 'created_at', label: '접수일', width: '110fr', render: inquiry => <span className={`block ${tableMainTextClassName}`}>{formatDate(inquiry.created_at, '.')}</span>},
    {
        key: 'answered_at', label: '답변일', width: '110fr',
        render: inquiry => (inquiry.answered_at === null
            ? <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>
            : <span className={`block ${tableMainTextClassName}`}>{formatDate(inquiry.answered_at, '.')}</span>),
    },
    {
        key: 'status', label: '상태', width: '96px',
        render: inquiry => <OwnerDotBadge label={FormatInquiryStatus[inquiry.status]} tone={statusBadgeTones[inquiry.status]} className={adminDotBadgeClassName}/>,
    },
];

function InquiryPhotos({photos, count}) {
    if (photos.length === 0) return count > 0 ? `사진 ${count}장 · 별도 승인자가 승인해야 볼 수 있어요.` : '첨부한 사진이 없어요.';

    return (
        <span className="flex flex-wrap gap-[8px]">
            {photos.map(photo => (
                <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" className="block size-[72px] flex-none overflow-hidden rounded-[12px]">
                    <Img className="size-full object-cover" src={photo.url} alt="첨부 사진"/>
                </a>
            ))}
        </span>
    );
}

const panel = {
    title: '문의 정보',
    getSubtitle: inquiry => `${getUserLabel(inquiry)} 회원 문의`,
    fields: [
        {
            type: 'info', rows: [
                {label: '센터', getValue: inquiry => inquiry.center.name},
                {label: '회원', getValue: getUserLabel},
                {label: '휴대폰', getValue: inquiry => addHyphen(inquiry.center_user.contact)},
                {label: '상태', getValue: inquiry => FormatInquiryStatus[inquiry.status]},
                {label: '접수일', getValue: inquiry => formatDateTime(inquiry.created_at, '.')},
                {label: '답변일', getValue: inquiry => formatDateTime(inquiry.answered_at, '.'), isHidden: inquiry => inquiry.answered_at === null},
            ],
        },
        {
            type: 'custom', key: 'case',
            render: (inquiry, onItemChange) => (
                <AdminCaseAccess url="/api/admin/inquiries" item={inquiry} onItemChange={onItemChange} isOpenCase={isOpenCase(inquiry)} closedHint="답변을 등록한 문의는 원문을 열람할 수 없어요."/>
            ),
        },
        {type: 'select', key: 'type', label: '유형', required: true, options: typeOptions},
        {type: 'text', key: 'title', label: '제목', required: true, maxLength: titleMaxLength},
        {type: 'readonly', label: '내용·답변', getValue: () => '원문을 열람하면 볼 수 있어요.', isHidden: inquiry => !isContentHidden(inquiry)},
        {type: 'textarea', key: 'description', label: '내용', required: true, maxLength: descriptionMaxLength, isHidden: isContentHidden},
        {type: 'readonly', label: '첨부 사진', getValue: inquiry => <InquiryPhotos photos={inquiry.photo_imgs} count={inquiry.photo_count}/>},
        {type: 'textarea', key: 'answer', label: '답변', maxLength: answerMaxLength, hint: '답변을 저장하면 문의가 끝나 원문을 다시 열람할 수 없어요. 저장해도 답변 알림은 가지 않아요.', isHidden: isContentHidden},
    ],
    destroy: {
        label: '삭제',
        getConfirm: inquiry => ({title: `${inquiry.title} 문의를 삭제할까요?`, description: destroyDescription}),
    },
};

function InquiryIndex() {
    return (
        <AdminIndex
            url="/api/admin/inquiries"
            name="문의"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: '', type: '', is_anonymous: '', assignee: ''}}
            tabs={{key: 'status', label: '답변 상태', items: [{value: '', label: '전체'}, ...toSelectOptions(Object.values(InquiryStatus), FormatInquiryStatus)]}}
            filters={[
                adminCenterFilter,
                {key: 'type', label: '유형', allLabel: '유형 전체', options: typeOptions},
                {key: 'is_anonymous', label: '익명 여부', allLabel: '익명 여부 전체', options: [{value: '1', label: '익명 문의'}, {value: '0', label: '실명 문의'}]},
                adminAssigneeFilter,
            ]}
            sorts={[
                {value: '', label: '접수일 ↓'},
                {value: 'created_at:asc', label: '접수일 ↑'},
                {value: 'answered_at:desc', label: '답변일 ↓'},
                {value: 'answered_at:asc', label: '답변일 ↑'},
            ]}
            searchLabel="제목 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `문의 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 문의가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <InquiryIndex/>
        </Suspense>
    );
}
