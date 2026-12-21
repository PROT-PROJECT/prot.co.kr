import {useQuery} from "@tanstack/react-query";
import trainerSettlementApi from "@/lib/api/trainer/trainerSettlementApi";

export default function useTrainerSettlementQuery() {
    return useQuery({
        queryKey: ['trainer', 'settlement'],
        queryFn: () => trainerSettlementApi.show().then(response => response.data.data),
    });
}
