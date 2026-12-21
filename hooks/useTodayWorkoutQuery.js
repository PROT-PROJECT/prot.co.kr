import {useQuery} from "@tanstack/react-query";
import useServerQueryData from "@/hooks/useServerQueryData";
import workoutsApi from "@/lib/api/workoutsApi";

export const todayWorkoutQueryKey = ['workouts', 'today'];

export default function useTodayWorkoutQuery(serverQuery = null) {
    useServerQueryData(todayWorkoutQueryKey, serverQuery);

    return useQuery({
        queryKey: todayWorkoutQueryKey,
        queryFn: () => workoutsApi.today().then(response => response.data.data),
        staleTime: 0,
    });
}
