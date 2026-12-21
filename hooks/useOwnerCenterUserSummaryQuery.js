import {useQuery} from "@tanstack/react-query";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";

export const invalidateOwnerCenterUsers = (queryClient) => Promise.all([
    queryClient.invalidateQueries({queryKey: ['owner', 'center-users']}),
    queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    queryClient.invalidateQueries({queryKey: ['owner', 'dashboard', 'kpi']}),
]);

export default function useOwnerCenterUserSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'center-users', 'summary'],
        queryFn: () => ownerCenterUsersApi.summary().then(response => response.data.data),
    });
}
