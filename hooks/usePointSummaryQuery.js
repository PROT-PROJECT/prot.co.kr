import {useQuery} from "@tanstack/react-query";
import pointsApi from "@/lib/api/pointsApi";

export const pointSummaryQueryKey = ['points'];

export default function usePointSummaryQuery() {
    return useQuery({
        queryKey: pointSummaryQueryKey,
        queryFn: () => pointsApi.show().then(response => response.data.data),
        staleTime: 0,
    });
}
