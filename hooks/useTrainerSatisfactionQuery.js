import {useQuery} from "@tanstack/react-query";
import trainerSatisfactionApi from "@/lib/api/trainer/trainerSatisfactionApi";

export const trainerSatisfactionQueryKey = ['trainer', 'satisfaction'];

export default function useTrainerSatisfactionQuery() {
    return useQuery({
        queryKey: trainerSatisfactionQueryKey,
        queryFn: () => trainerSatisfactionApi.show().then(response => response.data.data),
    });
}
