'use client';

import {Suspense, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import axiosInstance from "@/lib/util/axiosInstance";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, REVIEW_MAX_LENGTH, REVIEW_TAB_LABELS} from "@/lib/util/constants";
import {formatDate, formatDateTime} from "@/lib/util/utils";
import {adminDotBadgeClassName, adminFieldHintClassName, adminFieldLabelClassName, adminSaveButtonClassName, adminTextareaClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter, adminTrainerFilter} from "@/components/admin/adminFilters";

const destroyDescription = '삭제한 리뷰는 되돌릴 수 없어요.';

const isReplied = review => review.reply !== null;

const formatReportCount = review => `${review.report_count}건`;

// 처리 전 신고에 결과와 사유를 남긴다. 후기 내용, 공개 상태는 위의 저장으로 따로 바꾼다
function ReportHandle({review, onHandled}) {
    const queryClient = useQueryClient();
    const [message, setMessage] = useState('');
    const [reason, setReason] = useState('');
    const reports = review.pending_reports ?? [];
    const mutation = useMutation({
        mutationFn: () => axiosInstance.patch(`/api/admin/reviews/${review.id}`, {
            report_last_id: reports.at(-1).id,
            // 화면에 보인 이의제기만 끝낸다. 그사이 들어온 것이 있으면 서버가 거절한다
            report_appealed_ids: reports.filter(report => report.appealed_at).map(report => report.id),
            report_result_message: message.trim(),
            report_result_reason: reason.trim(),
        }),
        onSuccess: response => onHandled(response.data.data),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['/api/admin/reviews']}),
    });

    return (
        <div className="flex flex-col gap-[8px]">
            <h3 className={adminFieldLabelClassName}>처리 전 신고 {reports.length}건</h3>
            <ul className={`flex flex-col gap-[6px] ${tableMainTextClassName}`}>
                {reports.map(report => (
                    <li key={report.id} className="break-words whitespace-pre-line">
                        {report.reporter_type === 'user' ? '회원' : '트레이너'} 신고 · {formatDateTime(report.created_at, '.')}
                        {report.appeal_reason && `\n이의제기: ${report.appeal_reason}\n앞서 안내: ${report.result_message} (${report.result_reason})`}
                    </li>
                ))}
            </ul>
            <textarea aria-label="처리 결과" placeholder="처리 결과" value={message} maxLength={1000} onChange={event => setMessage(event.target.value)} className={adminTextareaClassName}/>
            <textarea aria-label="처리 사유" placeholder="처리 사유" value={reason} maxLength={1000} onChange={event => setReason(event.target.value)} className={adminTextareaClassName}/>
            <p className={adminFieldHintClassName}>신고한 사람에게 알리고 7일 안에 한 번 이의를 받아요. 후기를 지우려면 먼저 처리해 주세요.</p>
            <button type="button" onClick={() => mutation.mutate()} disabled={mutation.isPending || message.trim() === '' || reason.trim() === ''} className={adminSaveButtonClassName}>신고 처리 완료</button>
        </div>
    );
}

// 처리한 신고에 알린 결과와 사유를 다시 본다
function HandledReports({reports}) {
    return (
        <div className="flex flex-col gap-[8px]">
            <h3 className={adminFieldLabelClassName}>처리한 신고 {reports.length}건</h3>
            <ul className={`flex flex-col gap-[6px] ${tableMainTextClassName}`}>
                {reports.map(report => (
                    <li key={report.id} className="break-words whitespace-pre-line">
                        {report.reporter_type === 'user' ? '회원' : '트레이너'} 신고 · {formatDateTime(report.created_at, '.')} · {formatDateTime(report.handled_at, '.')} 처리
                        {report.result_message && `\n처리 결과: ${report.result_message}\n처리 사유: ${report.result_reason}`}
                        {report.appeal_reason && `\n이의제기: ${report.appeal_reason}`}
                        {report.appeal_result_message && `\n이의제기 답: ${report.appeal_result_message}\n답 사유: ${report.appeal_result_reason}`}
                    </li>
                ))}
            </ul>
        </div>
    );
}

// 신고 필터 (서버 is_reported boolean)
const reportOptions = [{value: '1', label: '신고된 리뷰'}, {value: '0', label: '신고 없는 리뷰'}];

const columns = [
    {key: 'content', label: '리뷰', width: '280fr', render: review => <AdminCellText main={review.content} sub={`${review.author_name} 회원, PT ${review.round}회차`}/>},
    {key: 'trainer', label: '트레이너', width: '120fr', render: review => <span className={`block ${tableMainTextClassName}`}>{review.trainer.name}</span>},
    {key: 'created_at', label: '작성일', width: '110fr', render: review => <span className={`block ${tableMainTextClassName}`}>{formatDate(review.created_at, '.')}</span>},
    {
        key: 'report_count', label: '신고', width: '84px',
        render: review => (review.report_count > 0 && review.pending_report_count !== 0
            ? <OwnerDotBadge label={review.pending_report_count ? `처리 전 ${review.pending_report_count}` : formatReportCount(review)} tone={badgeTones.warning} className={adminDotBadgeClassName}/>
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
        {type: 'custom', key: 'report_handle', isHidden: review => !review.pending_report_count, render: (review, changeItem) => <ReportHandle key={review.id} review={review} onHandled={changeItem}/>},
        {type: 'custom', key: 'handled_reports', isHidden: review => !review.handled_reports?.length, render: review => <HandledReports reports={review.handled_reports}/>},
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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <ReviewIndex/>
        </Suspense>
    );
}
