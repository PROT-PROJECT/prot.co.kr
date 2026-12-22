import {useQuery} from "@tanstack/react-query";
import trainerHomeApi from "@/lib/api/trainer/trainerHomeApi";

// 트레이너앱 홈 요약 중 다른 묶음 API 에 없는 값 (GET /api/trainer/home 의 unread_conversation_count). 메시지 아이콘 점과 문의 카드가 같이 쓴다
// 새 메시지가 오면 실시간 알림(AppRealtimeMessages)이 다시 받고, 웹소켓이 붙지 않은 동안을 위해 홈에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다 (정해야할것 12-B)
export const trainerHomeQueryKey = ['trainer', 'home'];

/*
 * 지금 근무 센터가 바뀌었을 수 있을 때(센터 선택, 근무 센터 추가와 삭제) 센터마다 다른 트레이너앱 값(['trainer'])을 모두 다시 받는다
 * 홈 요약은 다시 받는 동안 이전 센터의 다음 수업 카드가 누를 수 있는 버튼으로 남지 않게 처음 상태로 되돌려(resetQueries) 받는다 (대표 웹 OwnerGymSwitchMenu 와 같은 이유)
 */
export const reloadTrainerCenterQueries = (queryClient) => Promise.all([
    queryClient.resetQueries({queryKey: trainerHomeQueryKey}),
    queryClient.invalidateQueries({queryKey: ['trainer'], predicate: query => query.queryKey[1] !== trainerHomeQueryKey[1]}),
]);

export default function useTrainerHomeQuery() {
    return useQuery({
        queryKey: trainerHomeQueryKey,
        queryFn: () => trainerHomeApi.index().then(response => response.data.data),
        staleTime: 0,
    });
}
