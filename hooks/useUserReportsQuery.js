import {useInfiniteQuery} from "@tanstack/react-query";
import conversationsApi from "@/lib/api/conversationsApi";

// 회원이 넣은 대화 신고와 후기 신고 (마이의 줄과 내역 화면). 실패는 화면이 알린다
export default function useUserReportsQuery() {
    return useInfiniteQuery({
        queryKey: ['user', 'conversation-reports'],
        queryFn: ({pageParam}) => conversationsApi.myReports({params: {before_id: pageParam}, skipErrorPage: true, skipAlert: true, skipNotFoundPage: true}).then(response => response.data),
        initialPageParam: null,
        getNextPageParam: last => last.has_more ? last.next_before_id : undefined,
        retry: false,
    });
}
