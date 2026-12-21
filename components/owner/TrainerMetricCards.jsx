'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import {centerUserMetricItems, toMetric} from "@/components/owner/UserMetricCards";
import useOwnerCenterTrainerSummaryQuery from "@/hooks/useOwnerCenterTrainerSummaryQuery";
import useOwnerCenterUserSummaryQuery from "@/hooks/useOwnerCenterUserSummaryQuery";
import {formatNumber} from "@/lib/util/utils";

const trainerTotalItem = {key: 'total', label: '전체 트레이너', getValue: summary => summary.total_count, getNote: summary => `+${formatNumber(summary.joined_this_month_count)} 이번달`};

export default function TrainerMetricCards() {
    const trainerSummaryQuery = useOwnerCenterTrainerSummaryQuery();
    const userSummaryQuery = useOwnerCenterUserSummaryQuery();

    return (
        <ul className="mr-[0.44px] -ml-[0.44px] grid grid-cols-4 gap-[14px]">
            <OwnerMetricCard isLoading={trainerSummaryQuery.isLoading} metric={toMetric(trainerTotalItem, trainerSummaryQuery.data)}/>
            {centerUserMetricItems.map(item => <OwnerMetricCard key={item.key} isLoading={userSummaryQuery.isLoading} metric={toMetric(item, userSummaryQuery.data)}/>)}
        </ul>
    );
}
