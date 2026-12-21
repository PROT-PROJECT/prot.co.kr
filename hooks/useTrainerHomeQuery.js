import {useQuery} from "@tanstack/react-query";
import trainerHomeApi from "@/lib/api/trainer/trainerHomeApi";

export const trainerHomeQueryKey = ['trainer', 'home'];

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
