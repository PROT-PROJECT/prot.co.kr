import {useQuery} from "@tanstack/react-query";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";

const userCountForm = {per_page: 1};

export default function useTrainerUserCountQuery(enabled) {
    return useQuery({
        queryKey: ['trainer', 'users', userCountForm],
        queryFn: () => trainerUsersApi.index(userCountForm).then(response => response.data.meta.total),
        enabled,
    });
}
