'use client';

import Skeleton from "@/components/app/Skeleton";
import useTrainerReviewSummaryQuery from "@/hooks/useTrainerReviewSummaryQuery";

const cardClassName = 'mt-[19px] mr-[20.01px] ml-[19.99px] grid h-[74.856px] grid-cols-[140.72fr_78.73fr_127.78fr] rounded-[24.852px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pt-[12.2px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const itemClassName = 'flex min-w-0 flex-col items-center text-center whitespace-nowrap';

const labelClassName = '-mt-[0.58px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const summaryLabels = [
    {key: 'total', label: '받은 후기'},
    {key: 'replyRate', label: '답글률'},
    {key: 'private', label: '비공개'},
];

const getSummaryValues = (summary) => ({
    total: String(summary.total),
    replyRate: `${summary.reply_rate}%`,
    private: String(summary.private_count),
});

export default function TrainerReviewSummary() {
    const {data: summary, isLoading, isError} = useTrainerReviewSummaryQuery();

    if (isError) return null;

    const values = isLoading ? null : getSummaryValues(summary);

    return (
        <ul aria-busy={isLoading || undefined} className={cardClassName}>
            {summaryLabels.map(summaryLabel => (
                <li key={summaryLabel.key} className={itemClassName}>
                    {values === null ? (
                        <div className="py-[4px]">
                            <Skeleton className="h-[20px] w-[36px] rounded-[4px]"/>
                        </div>
                    ) : (
                        <span className="font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{values[summaryLabel.key]}</span>
                    )}
                    <span className={labelClassName}>{summaryLabel.label}</span>
                </li>
            ))}
        </ul>
    );
}
