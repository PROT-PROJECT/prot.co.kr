'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatNoticeStatus, NoticeStatus} from "@/enums/statuses";
import {FormatNoticeAudience, FormatNoticeType, NoticeAudience, NoticeType} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatNumber, hasEditorContent, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";
import {noticeStatusBadgeTones} from "@/components/owner/NoticeBoard";

const titleMaxLength = 20;
const imageMaxCount = 5;

const typeOptions = toSelectOptions(Object.values(NoticeType), FormatNoticeType);

const writableStatusOptions = toSelectOptions([NoticeStatus.PUBLISHED, NoticeStatus.SCHEDULED, NoticeStatus.DRAFT], FormatNoticeStatus);

const destroyDescription = '삭제한 글은 소식 목록과 대표 웹 공지 목록에서 빠져요. 이미 보낸 게시 알림은 지워지지 않아요.';

const columns = [
    {key: 'title', label: '제목', width: '260fr', render: notice => <AdminCellText main={notice.title} sub={FormatNoticeType[notice.type]}/>},
    getAdminCenterColumn('130fr'),
    {key: 'owner', label: '작성자', width: '110fr', render: notice => <span className={`block ${tableMainTextClassName}`}>{notice.owner.name}</span>},
    {
        key: 'published_at', label: '게시일', width: '110fr',
        render: notice => (notice.published_at === null
            ? <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>
            : <span className={`block ${tableMainTextClassName}`}>{formatDate(notice.published_at, '.')}</span>),
    },
    {key: 'view_count', label: '조회수', width: '80fr', render: notice => <span className={`block ${tableMainTextClassName}`}>{formatNumber(notice.view_count)}</span>},
    {key: 'created_at', label: '작성일', width: '110fr', render: notice => <span className={`block ${tableMainTextClassName}`}>{formatDate(notice.created_at, '.')}</span>},
    {
        key: 'status', label: '상태', width: '96px',
        render: notice => <OwnerDotBadge label={FormatNoticeStatus[notice.status]} tone={noticeStatusBadgeTones[notice.status]} className={adminDotBadgeClassName}/>,
    },
];

const panel = {
    title: '게시글 정보',
    getSubtitle: notice => notice.title,
    fields: [
        {
            type: 'info', rows: [
                {label: '센터', getValue: notice => notice.center.name},
                {label: '작성자', getValue: notice => `${notice.owner.name} 대표`},
                {label: '지금 상태', getValue: notice => FormatNoticeStatus[notice.status]},
                {label: '조회수', getValue: notice => formatNumber(notice.view_count)},
                {label: '작성일', getValue: notice => formatDateTime(notice.created_at, '.')},
            ],
        },
        {
            type: 'pair', fields: [
                {type: 'select', key: 'type', label: '분류', required: true, options: typeOptions},
                {
                    type: 'select', key: 'status', label: '게시 상태', required: true, options: writableStatusOptions,
                    toInput: status => (status === NoticeStatus.ENDED ? NoticeStatus.PUBLISHED : status),
                    hint: '종료는 고를 수 없어요. 종료일이 지난 글은 게시중으로 저장해도 종료예요.',
                },
            ],
        },
        {type: 'text', key: 'title', label: '제목', required: true, maxLength: titleMaxLength},
        {
            type: 'editor', key: 'description', label: '본문',
            toInput: description => description ?? '',
            toPayload: description => (hasEditorContent(description) ? description : null),
            hint: '임시저장이 아니면 꼭 넣어야 해요.',
        },
        {type: 'datetime', key: 'published_at', label: '발행 시각', hint: '예약이면 꼭 넣어야 하고 지금 이후 시각이어야 해요. 예약이 아니면 저장할 때 쓰지 않아요.'},
        {
            type: 'pair', fields: [
                {type: 'date', key: 'started_on', label: '이벤트 시작일'},
                {type: 'date', key: 'ended_on', label: '이벤트 종료일', hint: '종료일이 지나면 종료로 바뀌어요.'},
            ],
        },
        {type: 'switch', key: 'is_banner', label: '상단 배너', hint: '같은 센터의 게시중, 예약 글 가운데 3개까지 켤 수 있어요.'},
        {type: 'switch', key: 'is_push', label: '푸시 알림 발송', hint: '켜두면 글이 게시될 때 노출 대상에게 알림을 한 번 보내요. 게시중인 글은 저장하면 바로 보내요. 이벤트 푸시는 제목 앞에 (광고)를 붙여 마케팅 수신에 동의한 사람에게만 보내고, 밤 9시부터 아침 8시 사이에 게시하면 아침 8시에 보내요.'},
        {type: 'checkboxes', key: 'audiences', label: '노출 대상', required: true, options: toSelectOptions(Object.values(NoticeAudience), FormatNoticeAudience)},
        {type: 'images', key: 'imgs', label: '첨부 이미지', maxCount: imageMaxCount},
    ],
    destroy: {
        label: '삭제',
        getConfirm: notice => ({title: `${notice.title} 글을 삭제할까요?`, description: destroyDescription}),
    },
};

function NoticeIndex() {
    return (
        <AdminIndex
            url="/api/admin/notices"
            name="게시글"
            unit="개"
            columns={columns}
            initialForm={{status: '', center_id: '', type: ''}}
            tabs={{key: 'status', label: '게시 상태', items: [{value: '', label: '전체'}, ...toSelectOptions(Object.values(NoticeStatus), FormatNoticeStatus)]}}
            filters={[
                adminCenterFilter,
                {key: 'type', label: '분류', allLabel: '분류 전체', options: typeOptions},
            ]}
            sorts={[
                {value: '', label: '작성일 ↓'},
                {value: 'created_at:asc', label: '작성일 ↑'},
                {value: 'published_at:desc', label: '게시일 ↓'},
                {value: 'published_at:asc', label: '게시일 ↑'},
                {value: 'title:asc', label: '제목 ↑'},
                {value: 'title:desc', label: '제목 ↓'},
            ]}
            searchLabel="제목 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `게시글 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 게시글이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <NoticeIndex/>
        </Suspense>
    );
}
