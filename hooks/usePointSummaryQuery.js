import {useQuery} from "@tanstack/react-query";
import pointsApi from "@/lib/api/pointsApi";

export const pointSummaryQueryKey = ['points'];

// config: axios 설정 (실패해도 오류 화면을 띄우지 않을 곳이 skipErrorPage 를 넘긴다)
export default function usePointSummaryQuery(config) {
    return useQuery({
        queryKey: pointSummaryQueryKey,
        queryFn: () => pointsApi.show({}, config).then(response => response.data.data),
        staleTime: 0,
    });
}
