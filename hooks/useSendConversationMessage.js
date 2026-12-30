import {useEffect, useRef} from "react";
import {useMutation, useMutationState, useQueryClient} from "@tanstack/react-query";
import {getLatestMessagesQueryKey, getSendMessageMutationKey} from "@/hooks/useConversationQueries";
import {getRealtimeReady} from "@/lib/util/realtime";

const QUEUED_AFTER_MS = 3000;
const QUEUED_SEND_GAP_MS = 1100;
// 밀린 메시지의 다음 차례. 서버 한도가 계정마다라 대화가 여럿이어도 한 줄로 센다
let nextQueuedSendAt = 0;

/*
 * 메시지 대화의 보내기. 낙관적 UI 로 보낸다 (사용자 지시 12-08)
 * 회원앱 UserConversation, 트레이너앱 TrainerConversation, 대표 웹 OwnerConversationPanel 이 같이 쓴다. 글(TEXT, body), 사진(PHOTO, photo_img), 파일(FILE, attachment_file)
 * 보내면 서버 응답을 기다리지 않고 보내는 중 말풍선을 바로 그린다 (useConversationMessages 가 메시지 끝에 붙인다). 입력칸은 보낸 쪽이 바로 비운다
 *   한 대화의 보내기는 보낸 순서대로 하나씩 간다 (mutation scope). 앞 메시지를 보내는 동안 보낸 메시지는 보내는 중으로 기다린다
 *   성공하면 서버가 돌려준 메시지로 그리고, 최신 페이지와 대화 목록을 다시 받는다. 다시 받은 페이지에 같은 메시지가 오면 id 로 하나만 남긴다
 *     웹소켓 채널에 붙어 있으면 보낸 사람 채널로도 새 메시지 알림이 와서 실시간 알림(AppRealtimeMessages)이 다시 받으므로 여기서는 다시 받지 않는다
 *   실패하면 보내지 못한 말풍선으로 남기고 다시 보내기와 삭제를 둔다. 서버가 거절한 문구(차단 등)는 axiosInstance 가 알림으로 띄운다
 *   응답이 없거나 서버 오류여도 오류 화면, 네트워크오류 화면으로 옮기지 않는다 (skipErrorPage. 옮기면 보내지 못한 메시지가 사라진다)
 *   보내는 중, 보내지 못한 메시지는 대화를 나갔다 들어와도 남는다 (mutation 캐시라 페이지를 새로 열면 사라진다)
 *   오프라인이면 실패로 바꾸지 않고 보내는 중으로 기다렸다가 다시 연결되면 보낸다. 앱을 내린 동안 차례를 기다리던 메시지는 앱으로 돌아오면 보낸다
 *     (TanStack Query mutation 의 기본 networkMode 'online' 과 화면 상태. 보내는 중인 메시지는 지울 수 없다)
 *     밀려 있던 메시지는 간격을 두고 보낸다. 한꺼번에 나가면 서버의 도배 제한(계정마다 10초에 10개)에 걸린다
 * api: 대화 API (storeMessage), conversationQueryKey: 대화 상세 쿼리 키, conversationListQueryKey: 대화 목록 쿼리 키 (대표 웹은 대화 목록이 없어 null)
 * 돌려주는 값: send(params) 보내기, retry(message) 보내지 못한 메시지를 다시 보내기, discard(message) 보내지 못한 메시지를 지우기
 *   retry, discard 의 message 는 useConversationMessages 가 메시지 끝에 붙인 보내지 못한 메시지다
 * onSendFailed: 응답이 없거나 서버 오류로 보내지 못했을 때 보내기 값으로 부른다 (안내 창). retryFailed 에 그대로 넘기면 다시 보낸다
 */
export default function useSendConversationMessage({api, conversationId, conversationQueryKey, conversationListQueryKey, onSent, onSendFailed}) {
    const queryClient = useQueryClient();
    const mutationKey = getSendMessageMutationKey(conversationQueryKey);

    // 보내기 값은 {params: 보낸 값, sentAt: 보낸 시각(보내는 중 말풍선의 날짜 줄과 시각)} 이다
    const {mutate} = useMutation({
        mutationKey,
        mutationFn: async ({params, sentAt}) => {
            if (Date.now() - Date.parse(sentAt) > QUEUED_AFTER_MS) {
                nextQueuedSendAt = Math.max(nextQueuedSendAt, Date.now()) + QUEUED_SEND_GAP_MS;
                await new Promise(resolve => setTimeout(resolve, nextQueuedSendAt - Date.now()));
            }
            const response = await api.storeMessage(conversationId, params, {skipErrorPage: true});
            return response.data.data;
        },
        // 먼저 보낸 메시지가 먼저 저장되게 한 대화의 보내기는 하나씩 보낸다
        scope: {id: JSON.stringify(mutationKey)},
        // 서버가 거절한 것(4xx)은 axiosInstance 가 문구를 띄운다. 응답이 없거나 서버 오류면 쓰는 쪽에 알려 안내 창을 띄울 수 있게 한다
        onError: (error, variables) => {
            if (!(error.response?.status < 500)) onSendFailed?.(variables);
        },
        // 보내지 못한 메시지는 다시 보내거나 지울 때까지 남긴다. 보낸 기록은 그 메시지가 받아 둔 페이지에 들어오면 useConversationMessages 가 지운다
        gcTime: Infinity,
        onSuccess: () => {
            onSent?.();
            if (getRealtimeReady()) return;
            queryClient.invalidateQueries({queryKey: getLatestMessagesQueryKey(conversationQueryKey), exact: true});
            if (conversationListQueryKey !== null) queryClient.invalidateQueries({queryKey: conversationListQueryKey, exact: true});
        },
    });

    const send = (params) => mutate({params, sentAt: new Date().toISOString(), conversationId});

    // 다시 보내면 보내지 못한 기록을 지우고 지금 보낸 메시지로 맨 뒤에 다시 붙인다
    const retry = (message) => {
        removeSendRecord(queryClient, message.mutationId);
        send(message.params);
    };

    const discard = (message) => removeSendRecord(queryClient, message.mutationId);

    // onSendFailed 로 받은 값을 다시 보낸다. 그사이 지웠거나 다시 보냈으면 아무것도 하지 않는다
    // 보내기 값으로 그 기록을 지운다. 지웠으면 true
    const discardFailed = (variables) => {
        const mutationCache = queryClient.getMutationCache();
        const failed = mutationCache.find({predicate: mutation => mutation.state.variables === variables});
        if (failed === undefined) return false;

        mutationCache.remove(failed);
        return true;
    };

    // 실패 창이 떠 있는 동안 다른 대화를 열었으면 그 상대에게 가지 않게 보내지 않는다. 실패 기록은 남는다
    const conversationIdRef = useRef(conversationId);
    useEffect(() => {
        conversationIdRef.current = conversationId;
    }, [conversationId]);

    const retryFailed = (variables) => {
        if (variables.conversationId !== conversationIdRef.current) return;
        if (discardFailed(variables)) send(variables.params);
    };

    return {send, retry, discard, discardFailed, retryFailed};
}

/*
 * 그 대화의 보내기 기록 {mutationId, status, params, sentAt, message}. useConversationMessages 가 메시지 목록에 합친다
 * status 는 'pending'(보내는 중, 앞 메시지를 기다리는 중 포함), 'error'(보내지 못함), 'success'(보냄) 이고 message 는 성공했을 때 서버가 돌려준 메시지다
 */
export function useMessageSendRecords(conversationQueryKey) {
    return useMutationState({
        // 만든 직후 아직 보내기 전인 기록(idle)은 보낸 값이 없어 뺀다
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

// 보내기 기록을 지운다. 지운 직후 버튼을 한 번 더 누른 것처럼 이미 없으면 그대로 둔다
export const removeSendRecord = (queryClient, mutationId) => {
    const mutationCache = queryClient.getMutationCache();
    const mutation = mutationCache.find({predicate: cachedMutation => cachedMutation.mutationId === mutationId});
    if (mutation !== undefined) mutationCache.remove(mutation);
};
