import {useQuery} from "@tanstack/react-query";
import growthApi from "@/lib/api/growthApi";

export const growthQueryKey = ['growth'];

export default function useGrowthQuery() {
    return useQuery({
        queryKey: growthQueryKey,
        queryFn: () => growthApi.show().then(response => response.data.data),
        staleTime: 0,
    });
}
