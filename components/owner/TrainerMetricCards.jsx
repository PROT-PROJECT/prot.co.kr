'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import {centerUserMetricItems, toMetric} from "@/components/owner/UserMetricCards";
import useOwnerCenterTrainerSummaryQuery from "@/hooks/useOwnerCenterTrainerSummaryQuery";
import useOwnerCenterUserSummaryQuery from "@/hooks/useOwnerCenterUserSummaryQuery";
import {formatNumber} from "@/lib/util/utils";

// 트레이너 관리(1:2972) 위쪽 숫자 카드 4개 (11 화면별 API 110)
// 전체 트레이너는 GET /api/owner/center-trainers/summary 의 total_count 와 '+N 이번달'(joined_this_month_count)이고,
// PT 진행 중, 이탈 위험, 만료 임박 (7일)은 회원 관리와 같은 GET /api/owner/center-users/summary 값이다 (회원 관리 숫자 카드와 같은 카드)
// 받기 전에는 카드마다 숫자 자리에 스켈레톤을 두고, 받지 못하면 숫자 자리를 비운다

const trainerTotalItem = {key: 'total', label: '전체 트레이너', getValue: summary => summary.total_count, getNote: summary => `+${formatNumber(summary.joined_this_month_count)} 이번달`};

export default function TrainerMetricCards() {
    const trainerSummaryQuery = useOwnerCenterTrainerSummaryQuery();
    const userSummaryQuery = useOwnerCenterUserSummaryQuery();

    return (
        // Figma 는 왼쪽 27.56px, 오른쪽 28.44px 여백으로 그렸다
        <ul className="mr-[0.44px] -ml-[0.44px] grid grid-cols-4 gap-[14px]">
            <OwnerMetricCard isLoading={trainerSummaryQuery.isLoading} metric={toMetric(trainerTotalItem, trainerSummaryQuery.data)}/>
            {centerUserMetricItems.map(item => <OwnerMetricCard key={item.key} isLoading={userSummaryQuery.isLoading} metric={toMetric(item, userSummaryQuery.data)}/>)}
        </ul>
    );
}
