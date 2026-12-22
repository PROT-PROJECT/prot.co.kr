import {useQuery} from "@tanstack/react-query";
import useServerQueryData from "@/hooks/useServerQueryData";
import workoutsApi from "@/lib/api/workoutsApi";

/*
 * 회원 홈 운동 카드의 오늘 운동 (GET /api/workouts/today). 오늘 운동 상태(status), 운동 중일 때 운동 타이머 카드 값(workout), 운동 완료일 때 [기록 보기] 의 운동 id(ended_workout_id)다 (정해야할것 03-C, 09-G)
 * 트레이너가 루틴을 고쳐 남은 세트가 없어지면 서버가 운동을 끝내서 회원앱이 알 수 없다. 홈에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다
 * 루틴 시작(UserRoutineList, ['workouts'] 전체), 세트 완료(WorkoutProgress), 운동 기록 저장(WorkoutTypeRecord) 뒤에는 이 키를 비운다(resetQueries)
 *   무효화(invalidateQueries)는 받아 둔 값을 남겨서, 홈에 돌아오면 다시 받기 전까지 이전 상태('운동 전')가 잠깐 보인다. 비우면 받기 전 숨김으로 그린다
 * 일시정지, 다시 시작은 다시 받지 않고 응답의 멈춘 시각과 운동 시간을 이 캐시에 바꿔 넣는다 (useWorkoutPauseMutation)
 * 홈 [운동 시작] 은 보고 있는 카드가 숨겨지지 않게 무효화해서 다시 받은 뒤 운동 시작 모달을 띄운다 (HomeWorkoutCard)
 * 나의 운동(WorkoutHub)도 이 키를 쓰고, 받아 둔 값이 진행 중이 아니면 새로 받은 값으로 확인한 뒤 홈으로 보낸다
 * 비콘 체크인(AppBeaconCheckIn)은 이 키 아래의 자기 키로 같은 API 를 받는다. 이 키를 무효화하거나 비우면 같이 다시 받는다
 * serverQuery: 서버 컴포넌트가 미리 받은 오늘 운동과 받은 시각 (회원 홈 SSR, useServerQueryData). 서버에서 받지 않았으면 null
 *   staleTime 이 0 이라 서버 값으로 그린 뒤에도 하이드레이션 뒤에 한 번 더 받는다
 */
export const todayWorkoutQueryKey = ['workouts', 'today'];

export default function useTodayWorkoutQuery(serverQuery = null) {
    useServerQueryData(todayWorkoutQueryKey, serverQuery);

    return useQuery({
        queryKey: todayWorkoutQueryKey,
        queryFn: () => workoutsApi.today().then(response => response.data.data),
        staleTime: 0,
    });
}
