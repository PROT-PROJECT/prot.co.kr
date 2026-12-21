import {useQuery} from "@tanstack/react-query";
import checkInsApi from "@/lib/api/checkInsApi";

export const checkInRewardQueryKey = ['check-ins', 'reward'];

export default function useCheckInRewardQuery() {
    return useQuery({
        queryKey: checkInRewardQueryKey,
        queryFn: () => checkInsApi.reward().then(response => response.data.data),
        staleTime: 0,
    });
}
