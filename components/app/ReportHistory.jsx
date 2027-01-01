'use client';

import {useCallback, useEffect, useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import {confirmLeave, pushOverlayClose} from "@/lib/util/overlayStack";
import {formatDate, formatMonthDayOrFullDate, formatTime} from "@/lib/util/utils";

const reasonLabels = {ABUSE: '욕설·비방', SEXUAL: '성적인 내용', SPAM: '광고성 전송', FRAUD: '사기 의심', ETC: '기타'};
// '조사 중' 은 따로 저장하지 않는다. 처리 전인데 담당자의 최초 확인 시각이 있으면 조사 중이다
const statuses = {
    RECEIVED: {label: '확인 대기', description: '신고를 접수했어요. 결과는 따로 알려 드려요.'},
    CHECKED: {label: '조사 중', description: '최초 확인을 마쳤어요. 조치 여부를 검토하고 있어요.'},
    HANDLED: {label: '조치 완료', description: '확인과 처리를 마쳤어요.'},
};
const appealedStatus = {label: '이의제기 확인 중', description: '이의제기를 접수했어요. 다시 확인해요.'};
const REASON_MAX_LENGTH = 1000;
const NEW_RISK_HINT = '새로 생긴 위험은 기한이 지나도 신고할 수 있어요.';

const formatMonthDayTime = date => `${formatMonthDayOrFullDate(date)} ${formatTime(date)}`;
const isReopened = report => report.status === 'RECEIVED' && Boolean(report.appealed_at);

function Result({title, message}) {
    return (
        <div className="mt-[10px]">
            <p className="font-bold">{title}</p>
            <p className="break-words whitespace-pre-line">{message}</p>
        </div>
    );
}

// 안내를 받고 7일 안이면 한 번 이의를 제기할 수 있다. 그 뒤의 문의는 고객센터로 안내한다
function Appeal({report, onAppeal, queryKey, isOpen, onOpenChange}) {
    const queryClient = useQueryClient();
    const [reason, setReason] = useState('');
    const mutation = useMutation({
        // 후기 신고는 번호가 대화 신고와 따로라 target 으로 가린다
        mutationFn: () => onAppeal(report.id, {reason: reason.trim(), ...(report.type === 'REVIEW' && {target: 'REVIEW'})}),
        onSettled: () => queryClient.invalidateQueries({queryKey}),
    });
    // 쓰던 이의 사유가 있으면 화면을 떠나기 전에 묻는다
    useLeaveConfirm(isOpen && reason.trim() !== '' && !mutation.isPending && !mutation.isSuccess);

    // 접수는 됐는데 내역을 다시 받지 못하면 예전 값이 남는다. 다시 보내지 못하게 한다
    if (mutation.isSuccess && report.can_appeal) {
        return (
            <p role="status" className={`mt-[8px] ${flowSubClassName}`}>
                이의제기를 접수했어요. <button type="button" onClick={() => queryClient.invalidateQueries({queryKey})} className={flowAccentClassName}>다시 불러오기</button>
            </p>
        );
    }

    if (!report.can_appeal) {
        return report.result_notified_at && !report.appealed_at
            ? <p className={`mt-[8px] ${flowSubClassName}`}>더 확인이 필요하면 고객센터로 문의해 주세요. {NEW_RISK_HINT}</p>
            : null;
    }

    if (!isOpen) return <p className={`mt-[8px] ${flowSubClassName}`}>{formatMonthDayTime(report.appeal_until)}까지 한 번 이의를 제기할 수 있어요. {NEW_RISK_HINT}</p>;

    return (
        <form
            className="mt-[10px]"
            onSubmit={event => {
                event.preventDefault();
                mutation.mutate();
            }}
        >
            <label className="block font-bold">
                이의제기 사유
                <textarea placeholder="다시 확인이 필요한 이유를 적어 주세요" value={reason} maxLength={REASON_MAX_LENGTH} onChange={event => setReason(event.target.value)} className={`mt-[6px] block w-full font-normal min-h-[96px] resize-none field-sizing-content outline-none select-text ${flowBoxClassName}`}/>
            </label>
            <div className="mt-[8px] flex justify-end gap-[20px]">
                <button type="button" onClick={() => onOpenChange(false)} className={`cursor-pointer ${flowSubClassName}`}>취소</button>
                <button type="submit" disabled={reason.trim() === '' || mutation.isPending} className={`${flowAccentClassName} disabled:opacity-40`}>이의제기 보내기</button>
            </div>
        </form>
    );
}

// 목록 카드는 시안처럼 상태만 보여 주고, 결과·사유·이의제기는 상세에서 본다
function ReportCard({report, title, onOpenDetail}) {
    const status = isReopened(report) ? appealedStatus : statuses[report.status === 'RECEIVED' && report.first_checked_at ? 'CHECKED' : report.status];
    // 조치 완료 줄은 고정 문구 대신 실제 안내를 보인다. 조치 없이 끝난 신고(삭제된 후기 등)도 있다
    const description = (report.status === 'HANDLED' && (report.appeal_result_message ?? report.result_message)) || status?.description;

    return (
        <article className={flowBoxClassName}>
            <div className="flex items-start justify-between gap-[12px] font-bold">
                <p className="min-w-0 wrap-anywhere">{`${formatMonthDayOrFullDate(report.created_at)} · ${title}`}</p>
                <p className="flex-none">{status?.label}</p>
            </div>
            <p className={`mt-[4px] line-clamp-2 break-words ${flowSubClassName}`}>{description}</p>
            {(report.status === 'HANDLED' || report.result_notified_at) && (
                <button type="button" onClick={onOpenDetail} className={`mt-[4px] block ${flowAccentClassName}`}>{report.can_appeal ? '처리 결과에 이의제기 ›' : '처리 결과 자세히 보기 ›'}</button>
            )}
        </article>
    );
}

// '신고 / 조치 결과와 이의제기' (회원 Figma 2186:52061). 처리 사유와 이의제기 기한은 시안 틀 안에 더했다
function ReportDetail({report, onAppeal, queryKey, backHref, onClose}) {
    const [isAppealing, setIsAppealing] = useState(false);
    const reopened = isReopened(report);
    const message = report.appeal_result_message ?? report.result_message;
    const reason = report.appeal_result_reason ?? report.result_reason;

    return (
        <FlowScreen
            title="신고 내역"
            fallbackHref={backHref}
            onBack={onClose}
            badge={reopened ? appealedStatus.label : '조치 완료'}
            heading={reopened ? '이의제기를 다시 확인하고 있어요' : '신고 검토를 마쳤어요'}
            description={message}
            footer={(
                <>
                    <button type="button" onClick={onClose} className={flowSecondaryClassName}>신고 목록</button>
                    {report.can_appeal && !isAppealing && <button type="button" onClick={() => setIsAppealing(true)} className={flowPrimaryClassName}>이의제기</button>}
                </>
            )}
        >
            <FlowSection title="처리 내역">
                <FlowRow label="신고일" value={formatDate(report.created_at, '.')}/>
                {report.first_checked_at && <FlowRow label="최초 확인" value={formatMonthDayTime(report.first_checked_at)}/>}
                {report.result_notified_at && <FlowRow label="결과 안내" value={formatMonthDayTime(report.result_notified_at)}/>}
                {report.appeal_result_notified_at && <FlowRow label="이의제기 답변" value={formatMonthDayTime(report.appeal_result_notified_at)}/>}
            </FlowSection>
            {reason && <FlowSection title="처리 사유"><p className="break-words whitespace-pre-line">{reason}</p></FlowSection>}
            <FlowSection title="검토 결과에 이견이 있나요?">
                <p className={flowSubClassName}>{report.can_appeal ? '이의 사유를 작성해 고객센터에 보내면 다시 검토해 드려요.' : '검토 결과에 대한 문의는 고객센터로 보내 주세요.'}</p>
                {report.appeal_result_message && report.result_message && <Result title="처음 안내" message={report.result_message}/>}
                {report.appeal_result_message && report.result_reason && <Result title="처음 처리 사유" message={report.result_reason}/>}
                {report.appeal_reason && <Result title="내 이의제기" message={report.appeal_reason}/>}
                <Appeal report={report} onAppeal={onAppeal} queryKey={queryKey} isOpen={isAppealing} onOpenChange={setIsAppealing}/>
            </FlowSection>
        </FlowScreen>
    );
}

// '신고 처리 내역' (트레이너 Figma 2186:60509). 회원앱 목록과 트레이너 상세는 시안이 없어 서로의 틀을 쓴다. 대화 신고와 후기 신고를 최근 순으로 함께 보여 준다
export default function ReportHistory({query, queryKey, onAppeal, backHref, backLabel, getReviewTitle}) {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = query;
    const [openedKey, setOpenedKey] = useState(null);
    // 후기 신고는 첫 쪽에만 온다. 예전 서버에는 없다
    const reports = data && [
        ...data.pages.flatMap(page => page.data).map(report => ({...report, type: 'CONVERSATION', key: `conversation-${report.id}`})),
        ...(data.pages[0].review_reports ?? []).map(report => ({...report, type: 'REVIEW', key: `review-${report.id}`})),
    ].sort((a, b) => b.created_at.localeCompare(a.created_at));
    const opened = reports?.find(report => report.key === openedKey);
    const isDetailOpen = opened !== undefined;
    const closeDetail = useCallback(() => confirmLeave().then(isConfirmed => isConfirmed && setOpenedKey(null)), []);
    // 상세는 목록과 같은 주소라 기기 뒤로가기를 따로 받아 목록으로 돌아간다
    useEffect(() => {
        if (isDetailOpen) return pushOverlayClose(closeDetail);
    }, [isDetailOpen, closeDetail]);

    if (opened) {
        return <ReportDetail report={opened} onAppeal={onAppeal} queryKey={queryKey} backHref={backHref} onClose={closeDetail}/>;
    }

    return (
        <FlowScreen
            title="신고 처리 내역"
            fallbackHref={backHref}
            heading={reports && `${hasNextPage ? '최근' : '내'} 신고 ${reports.length}건`}
            description="일반 신고는 영업일 기준 24시간 이내에 먼저 확인해요. 긴급 신고는 우선 확인해요."
            footer={<Link href={backHref} className={flowPrimaryClassName}>{backLabel}</Link>}
        >
            {isPending && <div aria-busy="true"><Skeleton className="h-[72px] w-full rounded-[18px]"/></div>}
            {isError && !reports && <p className={flowSubClassName}>신고 처리 내역을 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
            {reports?.map(report => (
                <ReportCard
                    key={report.key}
                    report={report}
                    title={report.type === 'REVIEW' ? getReviewTitle(report) : reasonLabels[report.reason] ?? '기타'}
                    onOpenDetail={() => setOpenedKey(report.key)}
                />
            ))}
            {hasNextPage && <button type="button" disabled={isFetchingNextPage} onClick={() => fetchNextPage()} className={`self-center ${flowAccentClassName}`}>이전 내역 더 보기</button>}
        </FlowScreen>
    );
}
