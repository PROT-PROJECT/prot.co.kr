import {useQuery} from "@tanstack/react-query";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";

/*
 * 대표 트레이너 수 (11). 트레이너 관리의 전체 트레이너 카드와 상태 탭 인원이 같이 쓴다
 * total_count, joined_this_month_count, status_counts{ACTIVE, ON_LEAVE, RESIGNED}. 소속 상태와 상관없이 지금 센터의 소속 행을 센다
 * 트레이너를 고치거나 지우면 ['owner', 'center-trainers'] 로 같이 무효화된다
 */
export default function useOwnerCenterTrainerSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'center-trainers', 'summary'],
        queryFn: () => ownerCenterTrainersApi.summary().then(response => response.data.data),
    });
}
