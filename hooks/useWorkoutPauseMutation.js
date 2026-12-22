import {useMutation, useQueryClient} from "@tanstack/react-query";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";

/*
 * 운동 일시정지, 다시 시작 (홈 운동 타이머 카드, 나의 운동, 루틴 진행의 [일시정지], 정해야할것 확정된 것 09-G). mutate(지금 멈췄는지) 로 부른다
 * 응답은 바뀐 운동 전체라 운동 진행 상황 캐시에 넣고, 오늘 운동(홈 카드, 나의 운동)이 같은 운동을 그리고 있으면 멈춘 시각과 운동 시간을 바꿔 넣는다
 *   다시 받지 않고 넣어서 홈 카드가 숨겨지거나 이전 모습이 잠깐 보이지 않는다. 일시정지로 바뀌는 값은 이 둘뿐이다 (세트 수는 그대로다)
 * onSuccess: 바뀐 운동을 받는다 (루틴 진행이 휴식 시간을 같이 멈춘다. 홈 카드와 나의 운동은 넘기지 않는다)
 */
export default function useWorkoutPauseMutation(workoutId, onSuccess = () => {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (isPaused) => (isPaused ? workoutsApi.resume(workoutId) : workoutsApi.pause(workoutId)),
        onSuccess: (res) => {
            const nextWorkout = res.data.data;
            queryClient.setQueryData(workoutQueryKey(workoutId), nextWorkout);
            queryClient.setQueryData(todayWorkoutQueryKey, (todayWorkout) => {
                // 홈 카드를 아직 받지 않았거나 다른 운동을 그리고 있으면 그대로 둔다
                if (todayWorkout === undefined || todayWorkout.workout === null || todayWorkout.workout.id !== nextWorkout.id) return todayWorkout;

                return {...todayWorkout, workout: {...todayWorkout.workout, paused_at: nextWorkout.paused_at, elapsed_seconds: nextWorkout.elapsed_seconds}};
            });
            onSuccess(nextWorkout);
        },
    });
}
