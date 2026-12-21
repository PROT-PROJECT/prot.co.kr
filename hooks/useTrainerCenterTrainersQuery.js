import {useQuery} from "@tanstack/react-query";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

export default function useTrainerCenterTrainersQuery(enabled = true) {
    return useQuery({
        queryKey: ['trainer', 'center-trainers'],
        queryFn: () => trainerCentersApi.centerTrainers().then(response => response.data.data),
        enabled,
        staleTime: 0,
    });
}
