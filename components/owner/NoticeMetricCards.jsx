'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import useOwnerNoticeSummaryQuery from "@/hooks/useOwnerNoticeSummaryQuery";
import {formatChangeRate, formatNumber, getChangeRate} from "@/lib/util/utils";

const getViewChangeNote = (summary) => {
    const rate = getChangeRate(summary.this_month_view_count, summary.last_month_view_count);
    if (rate !== null) return `전월 대비 ${formatChangeRate(rate)}`;

    return '지난달 기록 없음';
};

const metricItems = [
    {key: 'total', label: '전체 게시글', getValue: summary => `${formatNumber(summary.total_count)}건`, getNote: summary => `+${formatNumber(summary.this_month_count)} 이번달`},
    {key: 'published', label: '게시 중', getValue: summary => `${formatNumber(summary.published_count)}건`, getNote: () => '회원 앱 노출'},
    {key: 'scheduled', label: '예약 발행', getValue: summary => `${formatNumber(summary.scheduled_count)}건`, getNote: () => '발행 대기'},
    {key: 'views', label: '이번달 조회수', getValue: summary => formatNumber(summary.this_month_view_count), getNote: getViewChangeNote},
];

export default function NoticeMetricCards() {
    const {data: summary, isLoading} = useOwnerNoticeSummaryQuery();

    return (
        <ul className="mt-[16.32px] mr-[0.27px] -ml-[0.3px] grid grid-cols-4 gap-[14px]">
            {metricItems.map(item => (
                <OwnerMetricCard
                    key={item.key}
                    isLoading={isLoading}
                    metric={{label: item.label, value: summary === undefined ? '' : item.getValue(summary), note: summary === undefined ? '' : item.getNote(summary)}}
                />
            ))}
        </ul>
    );
}
