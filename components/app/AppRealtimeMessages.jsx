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

/*
 * 채팅 실시간 받기 (정해야할것 12-B). 회원앱, 트레이너앱 레이아웃과 대표 웹 화면 틀이 그린다
 * 로그인한 동안 내 계정 채널을 듣고(lib/util/realtime), 새 메시지가 오면 그 대화의 최신 메시지 페이지와 대화 목록, 읽지 않은 수를 다시 받는다
 *   대화 화면이 열려 있으면 새 메시지가 바로 보이고(useConversationMessages), 열려 있지 않은 화면은 다음에 열 때 다시 받는다
 * 채널에 붙을 때마다(처음, 끊겼다 다시 붙을 때) 붙기 전과 끊긴 사이에 온 메시지가 보이게 열려 있는 대화의 최신 페이지와 대화 목록, 읽지 않은 수를 모두 다시 받는다
 */

// 가드마다 새 메시지가 오면 다시 받을 쿼리
//   conversationsQueryKey: 그 가드의 대화 쿼리를 묶는 키, getConversationQueryKey: 대화 상세 쿼리 키 (최신 페이지 키를 만든다)
//   summaryQueryFilters: 대화 목록과 읽지 않은 수 (회원 홈 메시지 점, 트레이너 홈 API 의 unread_conversation_count). 대표 웹은 대화 목록과 읽음이 없다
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

// guard: 'api' 회원앱, 'trainer' 트레이너앱, 'owner' 대표 웹
export default function AppRealtimeMessages({guard}) {
    // 로그인한 계정 id. 로그아웃하면 채널을 그만 듣는다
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
