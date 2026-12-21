import {useMutation, useQueryClient} from "@tanstack/react-query";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";

export default function useWorkoutPauseMutation(workoutId, onSuccess = () => {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (isPaused) => (isPaused ? workoutsApi.resume(workoutId) : workoutsApi.pause(workoutId)),
        onSuccess: (res) => {
            const nextWorkout = res.data.data;
            queryClient.setQueryData(workoutQueryKey(workoutId), nextWorkout);
            queryClient.setQueryData(todayWorkoutQueryKey, (todayWorkout) => {
                if (todayWorkout === undefined || todayWorkout.workout === null || todayWorkout.workout.id !== nextWorkout.id) return todayWorkout;

                return {...todayWorkout, workout: {...todayWorkout.workout, paused_at: nextWorkout.paused_at, elapsed_seconds: nextWorkout.elapsed_seconds}};
            });
            onSuccess(nextWorkout);
        },
    });
}
