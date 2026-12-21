import {useQuery} from "@tanstack/react-query";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";

export const ownerSubscriptionQueryKey = ['owner', 'subscription'];

const CONFIRMING_REFETCH_INTERVAL = 5000;

const backgroundRequestConfig = {skipErrorPage: true, skipAlert: true};

const isConfirming = (subscription) => subscription !== undefined && subscription.has_confirming_payment === 1;

export const invalidateOwnerSubscription = (queryClient) => Promise.all([
    queryClient.invalidateQueries({queryKey: ownerSubscriptionQueryKey}),
    queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    queryClient.invalidateQueries({queryKey: ['owner', 'centers']}),
]);

export default function useOwnerSubscriptionQuery() {
    return useQuery({
        queryKey: [...ownerSubscriptionQueryKey, 'detail'],
        queryFn: ({client, queryKey}) => ownerSubscriptionApi.show({}, isConfirming(client.getQueryData(queryKey)) ? backgroundRequestConfig : {}).then(response => response.data.data),
        refetchInterval: query => (isConfirming(query.state.data) ? CONFIRMING_REFETCH_INTERVAL : false),
    });
}
