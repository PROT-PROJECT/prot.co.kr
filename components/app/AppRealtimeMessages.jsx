'use client';

import {useEffect} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {unreadConversationCountQueryKey} from "@/components/user/HomeMessageDot";
import useAuth from "@/hooks/useAuth";
import {
    getLatestMessagesQueryKey,
    getOwnerConversationQueryKey,
    getTrainerConversationQueryKey,
    getUserConversationQueryKey,
    isLatestMessagesQueryKey,
    ownerConversationsQueryKey,
    trainerConversationsQueryKey,
    userConversationsQueryKey,
} from "@/hooks/useConversationQueries";
import {trainerHomeQueryKey} from "@/hooks/useTrainerHomeQuery";
import {listenAccountChannel} from "@/lib/util/realtime";

const GUARD_MESSAGE_TARGET = {
    api: {
        conversationsQueryKey: userConversationsQueryKey,
        getConversationQueryKey: getUserConversationQueryKey,
        summaryQueryFilters: [{queryKey: userConversationsQueryKey, exact: true}, {queryKey: unreadConversationCountQueryKey}],
    },
    trainer: {
        conversationsQueryKey: trainerConversationsQueryKey,
        getConversationQueryKey: getTrainerConversationQueryKey,
        summaryQueryFilters: [{queryKey: trainerConversationsQueryKey, exact: true}, {queryKey: trainerHomeQueryKey}],
    },
    owner: {
        conversationsQueryKey: ownerConversationsQueryKey,
        getConversationQueryKey: getOwnerConversationQueryKey,
        summaryQueryFilters: [],
    },
};

export default function AppRealtimeMessages({guard}) {
    const {user, isAuthenticated} = useAuth(guard);
    const accountId = isAuthenticated ? user.id : null;
    const queryClient = useQueryClient();

    useEffect(() => {
        if (accountId === null) return undefined;

        const {conversationsQueryKey, getConversationQueryKey, summaryQueryFilters} = GUARD_MESSAGE_TARGET[guard];
        const invalidateSummary = () => Promise.all(summaryQueryFilters.map(filters => queryClient.invalidateQueries(filters)));

        return listenAccountChannel(guard, accountId, {
            onMessageSent: ({conversation_id: conversationId}) => Promise.all([
                queryClient.invalidateQueries({queryKey: getLatestMessagesQueryKey(getConversationQueryKey(conversationId)), exact: true}),
                invalidateSummary(),
            ]),
            onSubscribed: () => Promise.all([
                queryClient.invalidateQueries({queryKey: conversationsQueryKey, predicate: query => isLatestMessagesQueryKey(query.queryKey)}),
                invalidateSummary(),
            ]),
        });
    }, [guard, accountId, queryClient]);

    return null;
}
