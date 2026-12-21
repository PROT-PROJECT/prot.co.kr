import {useQuery} from "@tanstack/react-query";
import workoutsApi from "@/lib/api/workoutsApi";

export const workoutQueryKey = (workoutId) => ['workouts', Number(workoutId)];

export default function useWorkoutQuery(workoutId, options = {}) {
    return useQuery({
        queryKey: workoutQueryKey(workoutId),
        queryFn: () => workoutsApi.show(workoutId).then(response => response.data.data),
        ...options,
    });
}
