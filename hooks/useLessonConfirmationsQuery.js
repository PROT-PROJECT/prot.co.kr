import {useQuery} from "@tanstack/react-query";
import lessonsApi from "@/lib/api/lessonsApi";

// 회원의 확인을 기다리는 수업. 홈의 확인 창과 광고 배너가 같이 쓴다
export default function useLessonConfirmationsQuery() {
    return useQuery({
        queryKey: ['lesson-confirmations'],
        queryFn: () => lessonsApi.confirmations().then(response => response.data.data),
    });
}
