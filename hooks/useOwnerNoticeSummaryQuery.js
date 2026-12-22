import {useQuery} from "@tanstack/react-query";
import ownerNoticesApi from "@/lib/api/owner/ownerNoticesApi";

/*
 * 대표 공지 이벤트 건수 (13). 공지·이벤트 목록의 숫자 카드와 분류 탭 건수가 같이 쓴다
 * 게시글을 쓰거나 고치거나 지우면 ['owner', 'notices'] 로 같이 무효화된다
 */
export default function useOwnerNoticeSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'notices', 'summary'],
        queryFn: () => ownerNoticesApi.summary().then(response => response.data.data),
    });
}
