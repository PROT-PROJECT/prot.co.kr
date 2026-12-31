'use client';

import Link from "next/link";
import FlowScreen, {flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import useTrainerReportsQuery from "@/hooks/useTrainerReportsQuery";
import {formatMonthDayOrFullDate} from "@/lib/util/utils";

const reasonLabels = {ABUSE: '욕설·비방', SEXUAL: '성적인 내용', SPAM: '광고성 전송', FRAUD: '사기 의심', ETC: '기타'};
// 서버 상태는 접수와 처리 완료 둘뿐이고 결과를 알려 주지 않는다. 조치 내용, 결과 알림, 이의제기 문구는 서버에 생기면 넣는다
const statuses = {
    RECEIVED: {label: '확인 대기', description: '신고를 접수했어요.'},
    HANDLED: {label: '처리 완료', description: '확인과 처리를 마쳤어요.'},
};

// 트레이너 '메시지 / 신고 처리 내역' (Figma 2186:60509)
export default function TrainerReportHistory() {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerReportsQuery();
    const reports = data?.pages.flatMap(page => page.data);

    return (
        <FlowScreen
            title="신고 처리 내역"
            fallbackHref="/trainer/mypage/account"
            heading={reports && `${hasNextPage ? '최근' : '내'} 신고 ${reports.length}건`}
            description="일반 신고는 영업일 기준 24시간 이내에 먼저 확인해요. 긴급 신고는 우선 확인해요."
            footer={<Link href="/trainer/mypage/account" className={flowPrimaryClassName}>계정 관리로 돌아가기</Link>}
        >
            {isPending && <div aria-busy="true"><Skeleton className="h-[72px] w-full rounded-[18px]"/></div>}
            {isError && !reports && <p className={flowSubClassName}>신고 처리 내역을 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
            {reports?.map(report => (
                <article key={report.id} className={flowBoxClassName}>
                    <div className="flex items-start justify-between gap-[12px] font-bold">
                        <p className="min-w-0">{`${formatMonthDayOrFullDate(report.created_at)} · ${reasonLabels[report.reason] ?? '기타'}`}</p>
                        <p className="flex-none">{statuses[report.status]?.label}</p>
                    </div>
                    <p className={`mt-[4px] ${flowSubClassName}`}>{statuses[report.status]?.description}</p>
                </article>
            ))}
            {hasNextPage && <button type="button" disabled={isFetchingNextPage} onClick={() => fetchNextPage()} className={`self-center ${flowAccentClassName}`}>이전 내역 더 보기</button>}
        </FlowScreen>
    );
}
