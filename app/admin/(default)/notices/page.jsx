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

/*
 * 관리자 공지와 이벤트 (고객이 고른 시안 A 의 목록과 오른쪽 수정 패널)
 * 목록: GET /api/admin/notices (status, center_id, type, word, order_by, order_direction, page). 검색어는 제목만 찾는다
 *   작성일 기간(started_at, ended_at)도 받지만 목록 부품에 기간 입력칸이 없어 두지 않았다
 * 수정: PATCH /api/admin/notices/{id} (type, title, description, status, published_at, started_on, ended_on, is_banner, is_push, audiences, imgs). 대표 수정과 같은 규칙이다
 *   본문, 이벤트 기간, 첨부 이미지는 보내지 않으면 서버가 지워서 모두 고칠 수 있는 칸으로 두어 지금 값을 다시 보낸다 (첨부 이미지는 남긴 이미지 {id} 와 새 파일)
 *   본문은 대표 웹 공지 작성(NoticeForm)과 같은 공용 에디터(InputEditor)로 에디터 HTML 을 그대로 고친다. 글자, 이미지, 영상이 없으면 null 을 보낸다 (hasEditorContent)
 *   예약 발행 시각도 NoticeForm 과 같이 'YYYY-MM-DD HH:mm:ss' 로 보낸다. 서버는 게시 상태가 예약일 때만 이 값을 쓴다
 *     NoticeForm 은 예약 글만 발행 시각을 채우지만, 패널 칸은 게시 상태를 보고 값을 고를 수 없어(toInput 은 그 칸 값만 받는다) 게시한 글의 게시 시각도 그대로 보인다
 *   게시 상태는 서버가 받는 게시중, 예약, 임시저장만 고른다. 종료된 글은 NoticeForm 과 같이 게시중을 고른 모습으로 시작한다 (종료일이 지나 있어 저장해도 종료다)
 *   예약 시각이 지났거나 같은 센터 상단 배너가 이미 3개면 서버가 거절하고 그 문구가 알림으로 뜬다
 * 삭제: DELETE /api/admin/notices (ids). soft delete 라 목록에서 빠지고, 조회 기록과 이미 보낸 게시 알림은 남는다. 막는 조건이 없다
 * 글은 대표가 센터 글로 써서 등록 API 가 없어 추가 버튼을 두지 않는다
 * 대표 한 명이 여러 지점을 가질 수 있어 작성자로는 센터를 알 수 없어서, 표와 패널에 센터를 둔다 (지운 센터의 글도 센터 이름이 보인다)
 */

// 제목 최대 글자 수, 첨부 이미지 최대 장 수 (서버 Notice::TITLE_MAX_LENGTH, MAX_IMG_COUNT)
const titleMaxLength = 20;
const imageMaxCount = 5;

const typeOptions = toSelectOptions(Object.values(NoticeType), FormatNoticeType);

// 게시 상태 선택지 (서버가 받는 세 값. 종료는 받지 않는다)
const writableStatusOptions = toSelectOptions([NoticeStatus.PUBLISHED, NoticeStatus.SCHEDULED, NoticeStatus.DRAFT], FormatNoticeStatus);

const destroyDescription = '삭제한 글은 소식 목록과 대표 웹 공지 목록에서 빠져요. 이미 보낸 게시 알림은 지워지지 않아요.';

const columns = [
    {key: 'title', label: '제목', width: '260fr', render: notice => <AdminCellText main={notice.title} sub={FormatNoticeType[notice.type]}/>},
    getAdminCenterColumn('130fr'),
    {key: 'owner', label: '작성자', width: '110fr', render: notice => <span className={`block ${tableMainTextClassName}`}>{notice.owner.name}</span>},
    {
        key: 'published_at', label: '게시일', width: '110fr',
        // 임시저장 글은 게시 시각이 없다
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
        // 대표 수정과 같은 Notice::saveFrom 이다. 이미 게시중인 글은 푸시를 보낸 적이 없으면 저장하는 순간 보낸다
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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <NoticeIndex/>
        </Suspense>
    );
}
