'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, REVIEW_MAX_LENGTH, REVIEW_TAB_LABELS} from "@/lib/util/constants";
import {formatDate, formatDateTime} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter, adminTrainerFilter} from "@/components/admin/adminFilters";

const destroyDescription = '삭제한 리뷰는 되돌릴 수 없어요.';

const isReplied = review => review.reply !== null;

const formatReportCount = review => `${review.report_count}건`;

const reportOptions = [{value: '1', label: '신고된 리뷰'}, {value: '0', label: '신고 없는 리뷰'}];

const columns = [
    {key: 'content', label: '리뷰', width: '280fr', render: review => <AdminCellText main={review.content} sub={`${review.author_name} 회원, PT ${review.round}회차`}/>},
    {key: 'trainer', label: '트레이너', width: '120fr', render: review => <span className={`block ${tableMainTextClassName}`}>{review.trainer.name}</span>},
    {key: 'created_at', label: '작성일', width: '110fr', render: review => <span className={`block ${tableMainTextClassName}`}>{formatDate(review.created_at, '.')}</span>},
    {
        key: 'report_count', label: '신고', width: '84px',
        render: review => (review.report_count > 0
            ? <OwnerDotBadge label={formatReportCount(review)} tone={badgeTones.warning} className={adminDotBadgeClassName}/>
            : <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>{formatReportCount(review)}</span>),
    },
    {
        key: 'reply', label: '답글', width: '96px',
        render: review => (isReplied(review)
            ? <OwnerDotBadge label={REVIEW_TAB_LABELS.replied} tone={badgeTones.success} className={adminDotBadgeClassName}/>
            : <OwnerDotBadge label={REVIEW_TAB_LABELS.waiting} tone={badgeTones.warning} className={adminDotBadgeClassName}/>),
    },
    {key: 'is_private', label: '나만 보기', width: '84px', isToggle: true},
];

const panel = {
    title: '리뷰 정보',
    getSubtitle: review => `${review.author_name} 회원 리뷰`,
    fields: [
        {
            type: 'info', rows: [
                {label: '트레이너', getValue: review => review.trainer.name},
                {label: '회원', getValue: review => review.author_name},
                {label: '수업', getValue: review => `PT ${review.round}회차`},
                {label: '작성일', getValue: review => formatDateTime(review.created_at, '.')},
                {label: '신고', getValue: formatReportCount},
                {label: '답글 단 시각', getValue: review => formatDateTime(review.replied_at, '.'), isHidden: review => review.replied_at === null},
            ],
        },
        {type: 'textarea', key: 'content', label: '리뷰 내용', required: true, maxLength: REVIEW_MAX_LENGTH},
        {type: 'textarea', key: 'reply', label: '답글', maxLength: REVIEW_MAX_LENGTH, hint: '비우고 저장하면 답글이 지워지고 답글 대기로 돌아가요.'},
        {type: 'switch', key: 'is_private', label: '나만 보기', hint: '켜면 회원앱 트레이너 프로필과 리뷰 전체보기에서 이 리뷰가 빠져요.'},
    ],
    // 트레이너가 먼저 '나만 보기'를 켠 후기도 관리자 비공개로 확정할 수 있게 한다
    secondaryAction: {
        isHidden: review => review.hidden_by_admin !== 0 || review.is_private !== 1,
        getLabel: () => '관리자 비공개로 확정',
        getConfirm: () => ({title: '관리자 비공개로 확정할까요?', description: '트레이너가 이 리뷰를 다시 공개할 수 없어요.'}),
        getUrl: review => `/api/admin/reviews/${review.id}`,
        getPayload: () => ({hidden_by_admin: 1}),
    },
    destroy: {
        label: '삭제',
        getConfirm: review => ({title: `${review.author_name} 회원의 리뷰를 삭제할까요?`, description: destroyDescription}),
    },
};

function ReviewIndex() {
    return (
        <AdminIndex
            url="/api/admin/reviews"
            name="리뷰"
            unit="개"
            columns={columns}
            initialForm={{is_private: '', is_reported: '', center_id: '', trainer_id: ''}}
            tabs={{key: 'is_private', label: '공개 상태', items: [{value: '', label: '전체'}, {value: '0', label: '공개'}, {value: '1', label: '나만 보기'}]}}
            filters={[
                adminCenterFilter,
                adminTrainerFilter,
                {key: 'is_reported', label: '신고', allLabel: '신고 전체', options: reportOptions},
            ]}
            sorts={[
                {value: '', label: '작성일 ↓'},
                {value: 'created_at:asc', label: '작성일 ↑'},
                {value: 'report_count:desc', label: '신고 수 ↓'},
            ]}
            searchLabel="리뷰 내용 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `리뷰 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 리뷰가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <ReviewIndex/>
        </Suspense>
    );
}
