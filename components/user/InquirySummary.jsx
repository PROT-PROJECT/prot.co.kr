'use client';

import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {FormatInquiryStatus, InquiryStatus} from "@/enums/statuses";
import inquiriesApi from "@/lib/api/inquiriesApi";

// 문의내역(1:5440) 위 숫자 칸 (GET /api/inquiries/summary 의 total_count, answered_count, pending_count). 문의내역 목록과 같은 범위(이어진 모든 센터)로 센다 (14)
// 답변완료는 InquiryStatus 라벨이고, 확인중은 같은 상태(PENDING)의 라벨 '미응답' 과 달라 이 화면 문구를 그대로 쓴다 (14 ENUM)
// 문의를 접수하면 InquiryForm 이 ['inquiries', 'summary'] 를 무효화한다

const pendingLabel = '확인중';

// PROT / Card (Kind=Content 58). Figma 세 칸은 같은 간격이 아니라 글자 가운데가 카드 안쪽 70.89px, 180.47px, 283.55px 에 있다. 그 자리가 각 칸 가운데가 되게 칸 비율을 나눈다
const summaryListClassName = 'mt-[17.85px] grid h-[74.856px] grid-cols-[141.78fr_77.38fr_128.91fr] rounded-[17.339px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pt-[12.62px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const summaryItemClassName = 'flex min-w-0 flex-col items-center text-center whitespace-nowrap';

const summaryLabelClassName = '-mt-[0.57px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const summaryLabels = {
    total: '전체 문의',
    answered: FormatInquiryStatus[InquiryStatus.ANSWERED],
    pending: pendingLabel,
};

export default function InquirySummary() {
    const {data: summary, isLoading, isError} = useQuery({
        queryKey: ['inquiries', 'summary'],
        queryFn: () => inquiriesApi.summary().then(response => response.data.data),
    });

    if (isLoading) return <InquirySummarySkeleton/>;

    // 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다
    // 접수한 문의가 없으면 시안 빈 화면(1837:43620)에 숫자 칸이 없다
    if (isError || summary.total_count === 0) return null;

    const summaries = [
        {key: 'total', count: summary.total_count, label: summaryLabels.total},
        {key: 'answered', count: summary.answered_count, label: summaryLabels.answered},
        {key: 'pending', count: summary.pending_count, label: summaryLabels.pending},
    ];

    return (
        <ul className={summaryListClassName}>
            {summaries.map(item => (
                <li key={item.key} className={summaryItemClassName}>
                    <span className="font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{item.count}</span>
                    <span className={summaryLabelClassName}>{item.label}</span>
                </li>
            ))}
        </ul>
    );
}

// 건수를 받기 전 자리. 칸 이름은 그대로 두고 숫자(20px, 줄 28px)만 막대로 그린다
function InquirySummarySkeleton() {
    return (
        <ul aria-busy="true" className={summaryListClassName}>
            {Object.entries(summaryLabels).map(([key, label]) => (
                <li key={key} className={summaryItemClassName}>
                    <Skeleton className="my-[4px] h-[20px] w-[16px] rounded-[4px]"/>
                    <span className={summaryLabelClassName}>{label}</span>
                </li>
            ))}
        </ul>
    );
}
