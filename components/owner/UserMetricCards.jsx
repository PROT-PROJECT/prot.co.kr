'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import useOwnerCenterUserSummaryQuery from "@/hooks/useOwnerCenterUserSummaryQuery";
import {UserStatus} from "@/enums/statuses";
import {formatNumber} from "@/lib/util/utils";

const getReRegistrationNote = (summary) => {
    if (summary.re_registration_rate !== null) return `재등록률 ${summary.re_registration_rate}%`;

    return '재등록률 기록 없음';
};

export const centerUserMetricItems = [
    {key: 'pt', label: 'PT 진행 중', getValue: summary => summary.pt_active_count, getNote: getReRegistrationNote},
    {key: 'churn', label: '이탈 위험', getValue: summary => summary.status_counts[UserStatus.DORMANT], getNote: () => '14일 이상 미출입'},
    {key: 'expiring', label: '만료 임박 (7일)', getValue: summary => summary.status_counts[UserStatus.EXPIRING], getNote: () => '재등록 안내 필요'},
];

const metricItems = [
    {key: 'total', label: '전체 회원', getValue: summary => summary.total_count, getNote: summary => `+${formatNumber(summary.joined_this_month_count)} 이번달`},
    ...centerUserMetricItems,
];

export const toMetric = (item, summary) => ({
    label: item.label,
    value: summary === undefined ? '' : `${formatNumber(item.getValue(summary))}명`,
    note: summary === undefined ? '' : item.getNote(summary),
});

export default function UserMetricCards() {
    const {data: summary, isLoading} = useOwnerCenterUserSummaryQuery();

    return (
        <ul className="mr-[0.44px] -ml-[0.44px] grid grid-cols-4 gap-[14px]">
            {metricItems.map(item => <OwnerMetricCard key={item.key} isLoading={isLoading} metric={toMetric(item, summary)}/>)}
        </ul>
    );
}
