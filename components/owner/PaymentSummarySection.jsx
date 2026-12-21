'use client';

import {Suspense} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import {periodButtonBaseClassName} from "@/components/owner/PeriodFilter";
import {PeriodPicker, customPeriodKey, formatShortPeriodRange, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import useQueryForm from "@/hooks/useQueryForm";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {formatChangeRate, formatDate, formatNumber, formatWon} from "@/lib/util/utils";

const getSalesChangeNote = (summary) => {
    if (summary.sales_change_rate !== null) return `${formatChangeRate(summary.sales_change_rate)} MoM`;

    return '지난달 기록 없음';
};

const metricItems = [
    {key: 'sales', label: '이번달 총 매출', getValue: summary => formatWon(summary.sales_amount), getNote: getSalesChangeNote},
    {key: 'single', label: '1회 PT 결제', getValue: summary => formatWon(summary.single_pt_amount), getNote: summary => `${formatNumber(summary.single_pt_count)}건`},
    {key: 'membership', label: '정기권 / 1회', getValue: summary => formatWon(summary.membership_amount), getNote: summary => `${formatNumber(summary.membership_count)}건`},
    {key: 'refund', label: '환불', getValue: summary => (summary.refund_amount === 0 ? formatWon(0) : `-${formatWon(summary.refund_amount)}`), getNote: summary => `${formatNumber(summary.refund_count)}건 처리`},
];

const periodButtonClassName = `${periodButtonBaseClassName} h-[38px] min-w-[168.36px] justify-center gap-[12px] px-[7px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

const periodRowClassName = 'justify-end -mr-[0.36px]';

const periodPresetKeys = ['this_month'];

const calendarIcon = <ThemeImg className="size-[16px] flex-none" src="/images/owner-payments/icon_calendar.svg" darkSrc="/images/owner-common/icon_calendar_dark.svg" width={16} height={16} alt=""/>;

export default function PaymentSummarySection() {
    return (
        <Suspense fallback={<SummarySectionSkeleton/>}>
            <SummarySection/>
        </Suspense>
    );
}

function SummarySection() {
    const {form, setForm} = useQueryForm({summary_started_at: '', summary_ended_at: ''});
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod({period: customPeriodKey, started_at: form.summary_started_at, ended_at: form.summary_ended_at}, today, periodPresetKeys);
    const periodLabel = formatShortPeriodRange(selectedPeriod.range);

    const {data: summary, isLoading, isPlaceholderData} = useQuery({
        queryKey: ['owner', 'payments', 'summary', selectedPeriod.range],
        queryFn: () => ownerPaymentsApi.summary(selectedPeriod.range).then(response => response.data.data),
    });

    return (
        <>
            <PeriodPicker
                selectedPeriod={selectedPeriod}
                today={today}
                onChange={period => setForm({summary_started_at: period.started_at, summary_ended_at: period.ended_at})}
                dateButton={{label: `기간 ${periodLabel}`, className: periodButtonClassName, content: <>{calendarIcon}{periodLabel}</>}}
                className={periodRowClassName}
            />
            <MetricCards summary={summary} isLoading={isLoading || isPlaceholderData}/>
        </>
    );
}

function SummarySectionSkeleton() {
    return (
        <>
            <div className={`flex ${periodRowClassName}`}>
                <span className={periodButtonClassName}>{calendarIcon}<Skeleton as="span" className="inline-block h-[14px] w-[110px] rounded-[4px]"/></span>
            </div>
            <MetricCards isLoading/>
        </>
    );
}

function MetricCards({summary, isLoading}) {
    return (
        <>
            <ul className="mt-[18px] mr-[0.25px] -ml-[0.25px] grid grid-cols-4 gap-[14px]">
                {metricItems.map(item => (
                    <OwnerMetricCard
                        key={item.key}
                        isLoading={isLoading}
                        metric={{label: item.label, value: summary === undefined ? '' : item.getValue(summary), note: summary === undefined ? '' : item.getNote(summary)}}
                    />
                ))}
            </ul>
        </>
    );
}
