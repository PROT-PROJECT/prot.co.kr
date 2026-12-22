import {useQuery} from "@tanstack/react-query";
import workoutsApi from "@/lib/api/workoutsApi";

// 운동 진행 상황(GET /api/workouts/{id}) 쿼리 키. 루틴 진행은 주소의 글자 id('8'), 홈 운동 카드는 API 의 숫자 id(8)를 가져서 숫자로 맞춘다
// 맞추지 않으면 TanStack Query 가 다른 키로 봐서, 홈 카드에서 멈춘 운동이 루틴 진행에서는 멈추지 않은 모습으로 남는다
export const workoutQueryKey = (workoutId) => ['workouts', Number(workoutId)];

/*
 * 운동 진행 상황 하나: 루틴(운동, 세트), 완료한 세트, 지금 세트, 멈춘 시각, 운동 시간 (설계 09 화면별 API 15)
 * 루틴 진행(WorkoutProgress)과, 운동 완료 카드의 [기록 보기] 가 갈 끝난 운동을 미리 받아 두는 홈 운동 카드(HomeWorkoutCard)가 같이 쓴다
 * options: useQuery 옵션 (홈 카드의 enabled)
 */
export default function useWorkoutQuery(workoutId, options = {}) {
    return useQuery({
        queryKey: workoutQueryKey(workoutId),
        queryFn: () => workoutsApi.show(workoutId).then(response => response.data.data),
        ...options,
    });
}
