import {useQuery} from "@tanstack/react-query";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

// 트레이너 근무 센터 목록 (GET /api/trainer/center-trainers, 02). 헬스장 관리 목록과 프로필 편집 소속센터 시트가 같이 쓴다
// 헬스장 관리에서 더하고 지우는 목록이라 열 때마다 새로 받는다 (staleTime 0). 근무 센터를 더하고 지우는 곳이 ['trainer'] 를 무효화한다
// enabled: 부를 수 있는지 (소속센터 시트는 열 때 받는다)
export default function useTrainerCenterTrainersQuery(enabled = true) {
    return useQuery({
        queryKey: ['trainer', 'center-trainers'],
        queryFn: () => trainerCentersApi.centerTrainers().then(response => response.data.data),
        enabled,
        staleTime: 0,
    });
}
