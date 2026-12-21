import {useQuery} from "@tanstack/react-query";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";

export default function useTrainerUserQuery(centerUserId, canLoadCenterData, config = {}) {
    return useQuery({
        queryKey: ['trainer', 'users', centerUserId],
        queryFn: () => trainerUsersApi.show(centerUserId, config).then(response => response.data.data),
        enabled: canLoadCenterData,
        staleTime: 0,
    });
}
