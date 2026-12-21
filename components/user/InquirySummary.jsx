'use client';

import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {FormatInquiryStatus, InquiryStatus} from "@/enums/statuses";
import inquiriesApi from "@/lib/api/inquiriesApi";

const pendingLabel = '확인중';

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

    if (isError) return null;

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
