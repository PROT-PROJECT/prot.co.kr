import {useQuery} from "@tanstack/react-query";
import consentRecordsApi from "@/lib/api/consentRecordsApi";

export const ownerTermsPendingKey = ['owner', 'consent-records', 'pending'];

// 대표가 다시 동의해야 하는 문서. 이 경로가 없는 서버에서는 비어 있다
export default function useOwnerTermsPending() {
    return useQuery({queryKey: ownerTermsPendingKey, queryFn: () => consentRecordsApi.ownerPending().then(response => response.data.data), retry: false});
}
