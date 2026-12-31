'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import {formatMonthDayOrFullDate} from "@/lib/util/utils";

const reasonLabels = {ABUSE: '욕설·비방', SEXUAL: '성적인 내용', SPAM: '광고성 전송', FRAUD: '사기 의심', ETC: '기타'};
const statuses = {
    RECEIVED: {label: '확인 대기', description: '신고를 접수했어요.'},
    HANDLED: {label: '처리 완료', description: '확인과 처리를 마쳤어요.'},
};
const appealedStatus = {label: '이의제기 확인 중', description: '이의제기를 접수했어요. 다시 확인해요.'};
const REASON_MAX_LENGTH = 1000;

function Result({title, message}) {
    return (
        <div className="mt-[10px]">
            <p className="font-bold">{title}</p>
            <p className="break-words whitespace-pre-line">{message}</p>
        </div>
    );
}

// 안내를 받고 7일 안이면 한 번 이의를 제기할 수 있다. 그 뒤의 문의는 고객센터로 안내한다
function Appeal({report, onAppeal, queryKey}) {
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [reason, setReason] = useState('');
    const mutation = useMutation({
        mutationFn: () => onAppeal(report.id, {reason: reason.trim()}),
        onSettled: () => queryClient.invalidateQueries({queryKey}),
    });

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
            ? <p className={`mt-[8px] ${flowSubClassName}`}>더 확인이 필요하면 고객센터로 문의해 주세요.</p>
            : null;
    }

    if (!isOpen) {
        return (
            <>
                <p className={`mt-[8px] ${flowSubClassName}`}>{formatMonthDayOrFullDate(report.appeal_until)}까지 한 번 이의를 제기할 수 있어요.</p>
                <button type="button" onClick={() => setIsOpen(true)} className={`mt-[4px] ${flowAccentClassName}`}>이의제기</button>
            </>
        );
    }

    return (
        <form
            className="mt-[10px]"
            onSubmit={event => {
                event.preventDefault();
                mutation.mutate();
            }}
        >
            <textarea aria-label="이의 사유" placeholder="다시 확인이 필요한 이유를 적어 주세요" value={reason} maxLength={REASON_MAX_LENGTH} onChange={event => setReason(event.target.value)} className={`w-full min-h-[96px] resize-none field-sizing-content outline-none select-text ${flowBoxClassName}`}/>
            <div className="mt-[8px] flex justify-end gap-[20px]">
                <button type="button" onClick={() => setIsOpen(false)} className={`cursor-pointer ${flowSubClassName}`}>취소</button>
                <button type="submit" disabled={reason.trim() === '' || mutation.isPending} className={`${flowAccentClassName} disabled:opacity-40`}>보내기</button>
            </div>
        </form>
    );
}

// '신고 처리 내역' (트레이너 Figma 2186:60509). 회원앱은 시안이 없어 같은 틀을 쓴다
export default function ReportHistory({query, queryKey, onAppeal, backHref, backLabel}) {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = query;
    const reports = data?.pages.flatMap(page => page.data);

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
            {reports?.map(report => {
                const status = report.status === 'RECEIVED' && report.appealed_at ? appealedStatus : statuses[report.status];

                return (
                    <article key={report.id} className={flowBoxClassName}>
                        <div className="flex items-start justify-between gap-[12px] font-bold">
                            <p className="min-w-0">{`${formatMonthDayOrFullDate(report.created_at)} · ${reasonLabels[report.reason] ?? '기타'}`}</p>
                            <p className="flex-none">{status?.label}</p>
                        </div>
                        <p className={`mt-[4px] ${flowSubClassName}`}>{status?.description}</p>
                        {report.result_message && <Result title="조치 결과" message={report.result_message}/>}
                        {report.appeal_reason && <Result title="내 이의제기" message={report.appeal_reason}/>}
                        {report.appeal_result_message && <Result title="이의제기 답변" message={report.appeal_result_message}/>}
                        <Appeal report={report} onAppeal={onAppeal} queryKey={queryKey}/>
                    </article>
                );
            })}
            {hasNextPage && <button type="button" disabled={isFetchingNextPage} onClick={() => fetchNextPage()} className={`self-center ${flowAccentClassName}`}>이전 내역 더 보기</button>}
        </FlowScreen>
    );
}
