import {useQuery} from "@tanstack/react-query";
import trainerSettlementApi from "@/lib/api/trainer/trainerSettlementApi";

// 트레이너 이번달 PT 수, 결제 건수, 예상 정산 (GET /api/trainer/settlement, 10). 홈 이번달 요약 카드와 이번달 PT 현황이 같이 쓴다
// 지금 센터가 없으면 서버가 모두 0 으로 준다. 수업 종료가 이 키를 무효화한다 (LessonEndBar)
export default function useTrainerSettlementQuery() {
    return useQuery({
        queryKey: ['trainer', 'settlement'],
        queryFn: () => trainerSettlementApi.show().then(response => response.data.data),
    });
}
