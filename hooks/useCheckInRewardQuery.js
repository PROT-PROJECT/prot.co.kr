import {useQuery} from "@tanstack/react-query";
import checkInsApi from "@/lib/api/checkInsApi";

export const checkInRewardQueryKey = ['check-ins', 'reward'];

// config: axios 설정 (실패해도 오류 화면을 띄우지 않을 곳이 skipErrorPage 를 넘긴다)
export default function useCheckInRewardQuery(config) {
    return useQuery({
        queryKey: checkInRewardQueryKey,
        queryFn: () => checkInsApi.reward(config).then(response => response.data.data),
        staleTime: 0,
    });
}
