import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import {getNextPageParam} from "@/lib/util/utils";

// 메시지 무한 목록 쿼리 키. 대화 상세 쿼리 키 뒤에 'messages' 를 붙인다 (받아 둔 페이지와 최신 페이지를 모두 다시 받을 때 이 키를 무효화한다)
export const getMessagesQueryKey = (conversationQueryKey) => [...conversationQueryKey, 'messages'];

// 메시지 최신 페이지 쿼리 키 끝부분
const LATEST_MESSAGES_KEY = 'latest';

// 메시지 최신 페이지(page 1) 쿼리 키. 대화 화면이 새 메시지를 받는 쿼리이고(useConversationMessages), 보내기(useSendConversationMessage)와 실시간 알림(AppRealtimeMessages)이 무효화한다
export const getLatestMessagesQueryKey = (conversationQueryKey) => [...getMessagesQueryKey(conversationQueryKey), LATEST_MESSAGES_KEY];

// 최신 페이지 쿼리 키인지. 실시간 알림이 웹소켓 채널에 다시 붙을 때 그 가드의 대화 쿼리 가운데 최신 페이지만 다시 받는 데 쓴다
export const isLatestMessagesQueryKey = (queryKey) => queryKey[queryKey.length - 1] === LATEST_MESSAGES_KEY;

// 메시지 보내기 mutation 키. 대화마다 보내는 중, 보내지 못한 메시지를 이 키로 찾는다 (useSendConversationMessage)
export const getSendMessageMutationKey = (conversationQueryKey) => [...conversationQueryKey, 'send'];

// 가드마다 대화 상세 쿼리 키 (회원앱 UserConversation, 트레이너앱 TrainerConversation, 대표 웹 OwnerConversationPanel). 메시지 목록, 최신 페이지 키는 이 키 뒤에 붙여 만든다
// 대화 id 앞부분은 그 가드의 대화 쿼리를 묶는 키다 (회원, 트레이너는 대화 목록 쿼리 키와 같다). 실시간 알림(AppRealtimeMessages)이 이 앞부분으로 대화 쿼리를 찾는다
// 대화 id 는 글자로 넣는다. 주소에서 온 id(글자)와 API, 웹소켓 알림이 준 id(숫자)가 같은 키가 되게 한다
export const userConversationsQueryKey = ['conversations'];
export const trainerConversationsQueryKey = ['trainer', 'conversations'];
export const ownerConversationsQueryKey = ['owner', 'conversations'];
export const getUserConversationQueryKey = (conversationId) => [...userConversationsQueryKey, String(conversationId)];
export const getTrainerConversationQueryKey = (conversationId) => [...trainerConversationsQueryKey, String(conversationId)];
export const getOwnerConversationQueryKey = (conversationId) => [...ownerConversationsQueryKey, String(conversationId)];

/*
 * 메시지 대화 화면의 대화 상세와 메시지 무한 목록 (회원앱 UserConversation, 트레이너앱 TrainerConversation 이 같이 쓴다)
 * 메시지는 최신순 페이지로 오고, 받아 둔 페이지는 다시 받지 않는다 (staleTime Infinity). 새 메시지는 useConversationMessages 의 최신 페이지 쿼리가 받는다
 * 참여하지 않은 대화는 상세 요청이 실패 알림을 띄워서, 같은 알림이 두 번 뜨지 않게 첫 페이지 요청은 알림을 띄우지 않는다
 * api: 대화 API (show, messages), conversationQueryKey: 대화 상세 쿼리 키 (getUserConversationQueryKey, getTrainerConversationQueryKey). 메시지 쿼리 키는 그 뒤에 'messages' 를 붙인다
 */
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
