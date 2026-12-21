import {useMutation, useMutationState, useQueryClient} from "@tanstack/react-query";
import {getLatestMessagesQueryKey, getSendMessageMutationKey} from "@/hooks/useConversationQueries";
import {getRealtimeReady} from "@/lib/util/realtime";

export default function useSendConversationMessage({api, conversationId, conversationQueryKey, conversationListQueryKey}) {
    const queryClient = useQueryClient();
    const mutationKey = getSendMessageMutationKey(conversationQueryKey);

    const {mutate} = useMutation({
        mutationKey,
        mutationFn: ({params}) => api.storeMessage(conversationId, params, {skipErrorPage: true}).then(response => response.data.data),
        scope: {id: JSON.stringify(mutationKey)},
        gcTime: Infinity,
        onSuccess: () => {
            if (getRealtimeReady()) return;
            queryClient.invalidateQueries({queryKey: getLatestMessagesQueryKey(conversationQueryKey), exact: true});
            if (conversationListQueryKey !== null) queryClient.invalidateQueries({queryKey: conversationListQueryKey, exact: true});
        },
    });

    const send = (params) => mutate({params, sentAt: new Date().toISOString()});

    const retry = (message) => {
        removeSendRecord(queryClient, message.mutationId);
        send(message.params);
    };

    const discard = (message) => removeSendRecord(queryClient, message.mutationId);

    return {send, retry, discard};
}

export function useMessageSendRecords(conversationQueryKey) {
    return useMutationState({
        filters: {mutationKey: getSendMessageMutationKey(conversationQueryKey), exact: true, predicate: mutation => mutation.state.status !== 'idle'},
        select: mutation => ({
            mutationId: mutation.mutationId,
            status: mutation.state.status,
            params: mutation.state.variables.params,
            sentAt: mutation.state.variables.sentAt,
            message: mutation.state.data,
        }),
    });
}

export const removeSendRecord = (queryClient, mutationId) => {
    const mutationCache = queryClient.getMutationCache();
    const mutation = mutationCache.find({predicate: cachedMutation => cachedMutation.mutationId === mutationId});
    if (mutation !== undefined) mutationCache.remove(mutation);
};
