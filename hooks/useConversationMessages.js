import {useEffect, useLayoutEffect, useMemo, useRef} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getLatestMessagesQueryKey} from "@/hooks/useConversationQueries";
import useIsRealtimeReady from "@/hooks/useIsRealtimeReady";
import {removeSendRecord, useMessageSendRecords} from "@/hooks/useSendConversationMessage";

/*
 * 메시지 대화 화면의 메시지 합치기, 새 메시지 받기, 자동 읽음, 스크롤 (회원앱 UserConversation, 트레이너앱 TrainerConversation, 대표 웹 OwnerConversationPanel 이 같이 쓴다)
 * 새 메시지는 최신 페이지(page 1)만 다시 받아 id 로 합친다 (정해야할것 12-B)
 *   웹소켓으로 새 메시지 알림을 받으면 실시간 알림(AppRealtimeMessages)이 최신 페이지 쿼리를 무효화해서 다시 받는다
 *   웹소켓 채널에 붙지 않은 동안(로컬, 연결 끊김, 채널 인증 실패)은 대화가 열려 있는 동안 MESSAGE_REFETCH_INTERVAL 마다 다시 받는다 (useIsRealtimeReady)
 *   붙어 있는 동안에도 REALTIME_FALLBACK_REFETCH_INTERVAL 마다 다시 받는다. 서버가 웹소켓 서버로 알림을 보내지 못해도(백엔드 MessageSent 는 로그만 남긴다) 새 메시지가 보이게 한다
 * 내가 보낸 메시지는 낙관적 UI 로 그린다 (useSendConversationMessage 의 보내기 기록, 사용자 지시 12-08)
 *   보낸 메시지는 받아 둔 페이지에 들어올 때까지 서버가 돌려준 값으로 끼워 그리고, 들어오면 그 보내기 기록을 지운다
 *   보내는 중, 보내지 못한 메시지는 보낸 순서대로 맨 뒤에 붙인다 (toUnsentMessage 모양, 화면은 isUnsent, isSendFailed 로 가려 그린다)
 * 상대가 보낸 읽지 않은 메시지가 있으면(대화를 열 때, 새 메시지를 받을 때) 읽음 API 로 읽음으로 바꾸고 onRead 를 부른다 (대화 목록, 홈 메시지 점 무효화)
 *   읽음 API 가 없는 대화(대표 웹, api.read 없음)는 읽음으로 바꾸지 않는다
 * api: 대화 API (messages, read), conversationQueryKey: 대화 상세 쿼리 키 (useConversationQueries 와 같은 값)
 * data, dataUpdatedAt, refetchPages: 메시지 무한 목록 값, 받은 시각, 받아 둔 페이지를 모두 다시 받는 함수 (refetch)
 * scrollContainerRef: 메시지가 든 안쪽 스크롤 칸 (대표 웹 패널). 없으면 문서 스크롤(회원앱, 트레이너앱 화면)이다
 * isActive: 새 메시지를 다시 받을지 (대표 웹 패널은 닫혀 있는 동안 받지 않는다. 기본 true)
 * 돌려주는 값: 오래된 메시지부터(id 오름차순) 늘어놓은 메시지 목록. 끝에 보내는 중, 보내지 못한 메시지가 붙는다
 */

// 웹소켓 채널에 붙지 않은 동안 대화가 열려 있으면 메시지를 다시 받는 간격 (ms)
const MESSAGE_REFETCH_INTERVAL = 5000;

// 웹소켓 채널에 붙어 있는 동안 대화가 열려 있으면 메시지를 다시 받는 간격 (ms)
const REALTIME_FALLBACK_REFETCH_INTERVAL = 60000;

// 새 메시지가 왔을 때 화면 아래 끝이 스크롤 아래 끝에서 이만큼 안에 있으면 맨 아래로 내린다 (px). 이전 메시지를 보고 있으면 내리지 않는다
const NEAR_BOTTOM_DISTANCE = 120;

// 사용자가 누르지 않은 요청(새 메시지 다시 받기, 자동 읽음)의 axios 설정. 실패해도 알림, 오류 화면으로 보던 화면을 바꾸지 않는다
const backgroundRequestConfig = {skipErrorPage: true, skipAlert: true};

const byMessageId = (firstMessage, secondMessage) => firstMessage.id - secondMessage.id;

/*
 * 보내는 중, 보내지 못한 메시지를 메시지 목록에 붙일 모양 (보내기 기록 하나)
 * id: 서버 메시지 id 와 겹치지 않는 글자 (그릴 때 key), mutationId: 보내기 기록 번호 (보낸 순서, 다시 보내기와 지우기)
 * isUnsent: 서버 메시지와 가르는 값 (서버 메시지에는 없다), isSendFailed: 보내지 못했는지 (아니면 보내는 중)
 * params: 보낸 값 (화면이 UnsentMessageContent 로 그리고, 다시 보낼 때 그대로 보낸다), created_at: 보낸 시각 (날짜 줄, 시각)
 */
const toUnsentMessage = (sendRecord) => ({
    id: `unsent-${sendRecord.mutationId}`,
    mutationId: sendRecord.mutationId,
    isUnsent: true,
    isSendFailed: sendRecord.status === 'error',
    is_mine: 1,
    type: sendRecord.params.type,
    params: sendRecord.params,
    created_at: sendRecord.sentAt,
});

// 스크롤 칸(없으면 문서)의 전체 높이, 지금 위치, 보이는 높이와 위치 옮기기
const getScrollState = (container) => (container === null
    ? {scrollHeight: document.documentElement.scrollHeight, scrollTop: window.scrollY, clientHeight: window.innerHeight}
    : {scrollHeight: container.scrollHeight, scrollTop: container.scrollTop, clientHeight: container.clientHeight});

const scrollToPosition = (container, top) => {
    if (container === null) {
        window.scrollTo(0, top);
        return;
    }
    container.scrollTop = top;
};

export default function useConversationMessages({api, conversationId, conversationQueryKey, data, dataUpdatedAt, refetchPages, onRead, scrollContainerRef, isActive = true}) {
    const queryClient = useQueryClient();
    const isRealtimeReady = useIsRealtimeReady();
    const sendRecords = useMessageSendRecords(conversationQueryKey);

    // 새 메시지는 최신 페이지(page 1)만 다시 받는다. 처음에는 방금 받은 무한 목록 첫 페이지를 그대로 그리고 바로 한 번 다시 받는다 (staleTime 0)
    //   무한 목록 첫 페이지를 받은 뒤 이 쿼리가 생기기 전에 온 메시지는 실시간 알림이 무효화할 쿼리가 없어서, 열 때 다시 받아 놓치지 않는다
    //   그 뒤로는 실시간 알림이 무효화할 때와 간격(웹소켓에 붙지 않은 동안 5초, 붙어 있는 동안 60초)마다 다시 받는다
    // 메시지가 없는 대화도 상대가 보낸 첫 메시지를 받게 이 쿼리는 늘 둔다
    const {data: latestPage} = useQuery({
        queryKey: getLatestMessagesQueryKey(conversationQueryKey),
        queryFn: () => api.messages(conversationId, {page: 1}, backgroundRequestConfig).then(response => response.data),
        initialData: data.pages[0],
        initialDataUpdatedAt: dataUpdatedAt,
        staleTime: 0,
        refetchInterval: isRealtimeReady ? REALTIME_FALLBACK_REFETCH_INTERVAL : MESSAGE_REFETCH_INTERVAL,
        enabled: isActive,
    });

    // 채팅이라 받아 둔 페이지와 최신 페이지를 펼쳐 오래된 메시지부터(id 오름차순) 그린다
    // 새 메시지가 오면 페이지 경계가 밀려 같은 메시지가 두 페이지에 실릴 수 있어 id 로 하나만 남기고, 나중에 받은 최신 페이지 값을 쓴다
    const loadedMessages = useMemo(() => {
        const messageById = new Map();
        [...data.pages, latestPage].forEach(page => page.data.forEach(message => messageById.set(message.id, message)));
        return [...messageById.values()].sort(byMessageId);
    }, [data, latestPage]);

    // 보낸 메시지는 받아 둔 메시지에 아직 없으면 서버가 돌려준 값으로 끼우고, 보내는 중, 보내지 못한 메시지는 보낸 순서대로 맨 뒤에 붙인다
    const messages = useMemo(() => {
        const loadedMessageIds = new Set(loadedMessages.map(message => message.id));
        const sentMessages = sendRecords
            .filter(sendRecord => sendRecord.status === 'success' && !loadedMessageIds.has(sendRecord.message.id))
            .map(sendRecord => sendRecord.message);
        const unsentMessages = sendRecords.filter(sendRecord => sendRecord.status !== 'success').map(toUnsentMessage);

        return [...[...loadedMessages, ...sentMessages].sort(byMessageId), ...unsentMessages];
    }, [loadedMessages, sendRecords]);

    // 보낸 메시지가 받아 둔 메시지에 들어오면 그 보내기 기록을 지운다 (보내기 기록은 보내지 못한 메시지를 남기려고 저절로 지워지지 않는다)
    useEffect(() => {
        const loadedMessageIds = new Set(loadedMessages.map(message => message.id));
        sendRecords
            .filter(sendRecord => sendRecord.status === 'success' && loadedMessageIds.has(sendRecord.message.id))
            .forEach(sendRecord => removeSendRecord(queryClient, sendRecord.mutationId));
    }, [loadedMessages, sendRecords, queryClient]);

    // 앱을 내려 둔 동안처럼 다시 받지 못한 사이 한 페이지보다 많은 새 메시지가 오면 최신 페이지와 받아 둔 메시지 사이가 빈다. 그때는 받아 둔 페이지를 모두 다시 받는다
    const isLatestPageDetached = latestPage.meta.total - data.pages[0].meta.total > latestPage.meta.per_page;

    useEffect(() => {
        if (isLatestPageDetached) refetchPages();
    }, [isLatestPageDetached, refetchPages]);

    const canMarkAsRead = api.read !== undefined;
    const {mutate: markAsRead} = useMutation({
        mutationFn: () => api.read(conversationId, {}, backgroundRequestConfig),
        onSuccess: onRead,
    });

    // 상대가 보낸 읽지 않은 메시지 가운데 가장 최근 것. 대화를 열 때와 새 메시지를 받을 때 더 최근 것으로 바뀌면 읽음으로 바꾼다 (없으면 부르지 않는다)
    // 최신 페이지만 다시 받아 그보다 오래된 메시지의 read_at 은 비어 있는 채로 남을 수 있어, 이미 읽음으로 바꾼 id 보다 클 때만 부른다
    const latestUnreadMessageId = messages.reduce((latestId, message) => (message.is_mine === 0 && message.read_at === null ? message.id : latestId), null);
    const readMessageIdRef = useRef(0);

    useEffect(() => {
        if (canMarkAsRead && latestUnreadMessageId !== null && latestUnreadMessageId > readMessageIdRef.current) {
            readMessageIdRef.current = latestUnreadMessageId;
            markAsRead();
        }
    }, [canMarkAsRead, latestUnreadMessageId, markAsRead]);

    // 스크롤 아래 끝에서 지금 스크롤 위치까지의 거리. 이전 메시지를 위에 더한 뒤 보던 메시지가 제자리에 있게 쓴다
    const distanceFromBottomRef = useRef(0);
    // 직전에 그린 가장 오래된 메시지 id, 받아 둔 메시지(보낸 메시지 포함) 가운데 가장 최근 메시지 id, 보내는 중이거나 보내지 못한 메시지 가운데 가장 나중 보내기 기록 번호
    const renderedRangeRef = useRef(null);
    const hasScrollContainer = scrollContainerRef !== undefined;

    useEffect(() => {
        const container = hasScrollContainer ? scrollContainerRef.current : null;
        const scrollTarget = container === null ? window : container;
        let shownHeight = getScrollState(container).clientHeight;
        const handleScroll = () => {
            const {scrollHeight, scrollTop} = getScrollState(container);
            distanceFromBottomRef.current = scrollHeight - scrollTop;
        };
        // 안드로이드 앱은 키보드가 올라오면 화면 높이가 줄고 스크롤 위치는 그대로라 최신 메시지가 가려진다. 보던 아래 끝을 지킨다
        //   키보드만큼 크게 바뀔 때만 옮긴다. 모바일 브라우저의 주소창이 접히는 정도로는 옮기지 않는다
        const handleResize = () => {
            const {scrollHeight, clientHeight} = getScrollState(container);
            const bottomGap = distanceFromBottomRef.current - shownHeight;
            const isKeyboardSized = Math.abs(clientHeight - shownHeight) > 150;
            shownHeight = clientHeight;
            if (!isKeyboardSized) return;
            scrollToPosition(container, scrollHeight - clientHeight - bottomGap);
            handleScroll();
        };
        scrollTarget.addEventListener('scroll', handleScroll, {passive: true});
        window.addEventListener('resize', handleResize);
        return () => {
            scrollTarget.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
        };
    }, [hasScrollContainer, scrollContainerRef]);

    // 처음 그리면 맨 아래(가장 최근 메시지)로 내린다. Next 가 화면을 열 때 맨 위로 올리는 스크롤 처리(layout-router)가 같은 commit 에서 돌아서,
    // 캐시가 남은 대화를 다시 열 때도 맨 아래에서 시작하게 그 처리 뒤(그린 다음 프레임)에 내린다. 안쪽 스크롤 칸은 그 처리를 받지 않아 아래 useLayoutEffect 에서 바로 내린다
    useEffect(() => {
        if (hasScrollContainer) return undefined;
        const frameId = requestAnimationFrame(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            distanceFromBottomRef.current = document.documentElement.scrollHeight - window.scrollY;
        });
        return () => cancelAnimationFrame(frameId);
    }, [hasScrollContainer]);

    // 새 메시지가 오면 내가 보냈거나 맨 아래 근처를 보고 있을 때만 맨 아래로 내린다
    //   받은 메시지는 맨 뒤의 보내는 중, 보내지 못한 메시지 위에 끼므로 맨 끝 메시지가 아니라 받아 둔 메시지의 가장 최근 id 로 새 메시지인지 본다
    //   보내는 중 말풍선이 새로 붙으면(다시 보내기 포함) 내가 보낸 것이라 늘 내린다
    // 이전 메시지 페이지가 위에 붙으면 보던 메시지가 제자리에 있게 아래 끝에서의 거리를 지킨다 (iOS 웹뷰는 스크롤 고정을 해 주지 않는다)
    // 메시지가 없는 대화도 그리므로 가장 오래된, 가장 최근 메시지는 없을 수 있다
    useLayoutEffect(() => {
        const container = hasScrollContainer ? scrollContainerRef.current : null;
        const loadedMessageList = messages.filter(message => !message.isUnsent);
        const unsentMessageList = messages.filter(message => message.isUnsent);
        const newestLoadedMessage = loadedMessageList[loadedMessageList.length - 1];
        const previousRange = renderedRangeRef.current;
        const range = {
            oldestMessageId: messages.length > 0 ? messages[0].id : null,
            newestLoadedMessageId: newestLoadedMessage === undefined ? null : newestLoadedMessage.id,
            newestUnsentMutationId: unsentMessageList.length > 0 ? unsentMessageList[unsentMessageList.length - 1].mutationId : null,
        };
        const hasNewUnsentMessage = previousRange !== null && range.newestUnsentMutationId !== null
            && (previousRange.newestUnsentMutationId === null || range.newestUnsentMutationId > previousRange.newestUnsentMutationId);
        const hasNewLoadedMessage = previousRange !== null && range.newestLoadedMessageId !== previousRange.newestLoadedMessageId;

        if (previousRange === null && container !== null) {
            scrollToPosition(container, container.scrollHeight);
        } else if (hasNewUnsentMessage || hasNewLoadedMessage) {
            const isNearBottom = distanceFromBottomRef.current - getScrollState(container).clientHeight < NEAR_BOTTOM_DISTANCE;
            if (hasNewUnsentMessage || newestLoadedMessage.is_mine || isNearBottom) scrollToPosition(container, getScrollState(container).scrollHeight);
        } else if (previousRange !== null && range.oldestMessageId !== previousRange.oldestMessageId) {
            scrollToPosition(container, getScrollState(container).scrollHeight - distanceFromBottomRef.current);
        }

        renderedRangeRef.current = range;
        const {scrollHeight, scrollTop} = getScrollState(container);
        distanceFromBottomRef.current = scrollHeight - scrollTop;
    }, [messages, hasScrollContainer, scrollContainerRef]);

    return messages;
}
