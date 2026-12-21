import {useQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";

export default function useTrainerQuery(trainerId) {
    return useQuery({
        queryKey: ['trainers', Number(trainerId)],
        queryFn: () => trainersApi.show(trainerId).then(response => response.data.data),
    });
}
