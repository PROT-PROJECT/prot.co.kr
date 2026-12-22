import {useQuery} from "@tanstack/react-query";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";

// 대표 문의 수의 쿼리 키 (GET /api/owner/inquiries/summary). 답변을 보내면 ['owner', 'inquiries'] 로 같이 무효화된다
export const ownerInquirySummaryQueryKey = ['owner', 'inquiries', 'summary'];

// 대표 문의 수 {total_count, pending_count} (14). 대시보드 문의 카드 칩과 문의 패널 미응답 칩이 같이 쓴다
export const fetchOwnerInquirySummary = () => ownerInquiriesApi.summary().then(response => response.data.data);

// options: useQuery 에 더 넘길 값 (문의 패널은 열렸을 때만 받는 enabled)
export default function useOwnerInquirySummaryQuery(options = {}) {
    return useQuery({
        queryKey: ownerInquirySummaryQueryKey,
        queryFn: fetchOwnerInquirySummary,
        ...options,
    });
}
