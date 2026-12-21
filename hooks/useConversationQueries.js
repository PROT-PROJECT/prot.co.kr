import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import {getNextPageParam} from "@/lib/util/utils";

export const getMessagesQueryKey = (conversationQueryKey) => [...conversationQueryKey, 'messages'];

const LATEST_MESSAGES_KEY = 'latest';

export const getLatestMessagesQueryKey = (conversationQueryKey) => [...getMessagesQueryKey(conversationQueryKey), LATEST_MESSAGES_KEY];

export const isLatestMessagesQueryKey = (queryKey) => queryKey[queryKey.length - 1] === LATEST_MESSAGES_KEY;

export const getSendMessageMutationKey = (conversationQueryKey) => [...conversationQueryKey, 'send'];

export const userConversationsQueryKey = ['conversations'];
export const trainerConversationsQueryKey = ['trainer', 'conversations'];
export const ownerConversationsQueryKey = ['owner', 'conversations'];
export const getUserConversationQueryKey = (conversationId) => [...userConversationsQueryKey, String(conversationId)];
export const getTrainerConversationQueryKey = (conversationId) => [...trainerConversationsQueryKey, String(conversationId)];
export const getOwnerConversationQueryKey = (conversationId) => [...ownerConversationsQueryKey, String(conversationId)];

export default function useConversationQueries({api, conversationId, conversationQueryKey}) {
    const conversationQuery = useQuery({
        queryKey: conversationQueryKey,
        queryFn: () => api.show(conversationId).then(response => response.data.data),
    });

    const messagesQuery = useInfiniteQuery({
        queryKey: getMessagesQueryKey(conversationQueryKey),
        queryFn: ({pageParam}) => api.messages(conversationId, {page: pageParam}, pageParam === 1 ? {skipAlert: true} : {}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: Infinity,
    });

    return {conversationQuery, messagesQuery};
}
