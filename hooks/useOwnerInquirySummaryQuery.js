import {useQuery} from "@tanstack/react-query";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";

export const ownerInquirySummaryQueryKey = ['owner', 'inquiries', 'summary'];

export const fetchOwnerInquirySummary = () => ownerInquiriesApi.summary().then(response => response.data.data);

export default function useOwnerInquirySummaryQuery(options = {}) {
    return useQuery({
        queryKey: ownerInquirySummaryQueryKey,
        queryFn: fetchOwnerInquirySummary,
        ...options,
    });
}
