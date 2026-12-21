import {useQuery} from "@tanstack/react-query";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";

export default function useOwnerCenterTrainerSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'center-trainers', 'summary'],
        queryFn: () => ownerCenterTrainersApi.summary().then(response => response.data.data),
    });
}
