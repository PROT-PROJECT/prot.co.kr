import {useQuery} from "@tanstack/react-query";
import ownerNoticesApi from "@/lib/api/owner/ownerNoticesApi";

export default function useOwnerNoticeSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'notices', 'summary'],
        queryFn: () => ownerNoticesApi.summary().then(response => response.data.data),
    });
}
