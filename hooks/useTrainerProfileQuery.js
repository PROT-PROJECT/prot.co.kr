import {useQuery} from "@tanstack/react-query";
import trainerProfileApi from "@/lib/api/trainer/trainerProfileApi";

export const trainerProfileQueryKey = ['trainer', 'profile'];

export default function useTrainerProfileQuery(options = {}) {
    return useQuery({
        queryKey: trainerProfileQueryKey,
        queryFn: () => trainerProfileApi.show().then(response => response.data.data),
        ...options,
    });
}
