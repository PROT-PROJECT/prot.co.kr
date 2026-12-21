import {useEffect, useLayoutEffect, useMemo, useRef} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getLatestMessagesQueryKey} from "@/hooks/useConversationQueries";
import useIsRealtimeReady from "@/hooks/useIsRealtimeReady";
import {removeSendRecord, useMessageSendRecords} from "@/hooks/useSendConversationMessage";

const MESSAGE_REFETCH_INTERVAL = 5000;

const REALTIME_FALLBACK_REFETCH_INTERVAL = 60000;

const NEAR_BOTTOM_DISTANCE = 120;

const backgroundRequestConfig = {skipErrorPage: true, skipAlert: true};

const byMessageId = (firstMessage, secondMessage) => firstMessage.id - secondMessage.id;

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

    const {data: latestPage} = useQuery({
        queryKey: getLatestMessagesQueryKey(conversationQueryKey),
        queryFn: () => api.messages(conversationId, {page: 1}, backgroundRequestConfig).then(response => response.data),
        initialData: data.pages[0],
        initialDataUpdatedAt: dataUpdatedAt,
        staleTime: 0,
        refetchInterval: isRealtimeReady ? REALTIME_FALLBACK_REFETCH_INTERVAL : MESSAGE_REFETCH_INTERVAL,
        enabled: isActive,
    });

    const loadedMessages = useMemo(() => {
        const messageById = new Map();
        [...data.pages, latestPage].forEach(page => page.data.forEach(message => messageById.set(message.id, message)));
        return [...messageById.values()].sort(byMessageId);
    }, [data, latestPage]);

    const messages = useMemo(() => {
        const loadedMessageIds = new Set(loadedMessages.map(message => message.id));
        const sentMessages = sendRecords
            .filter(sendRecord => sendRecord.status === 'success' && !loadedMessageIds.has(sendRecord.message.id))
            .map(sendRecord => sendRecord.message);
        const unsentMessages = sendRecords.filter(sendRecord => sendRecord.status !== 'success').map(toUnsentMessage);

        return [...[...loadedMessages, ...sentMessages].sort(byMessageId), ...unsentMessages];
    }, [loadedMessages, sendRecords]);

    useEffect(() => {
        const loadedMessageIds = new Set(loadedMessages.map(message => message.id));
        sendRecords
            .filter(sendRecord => sendRecord.status === 'success' && loadedMessageIds.has(sendRecord.message.id))
            .forEach(sendRecord => removeSendRecord(queryClient, sendRecord.mutationId));
    }, [loadedMessages, sendRecords, queryClient]);

    const isLatestPageDetached = latestPage.meta.total - data.pages[0].meta.total > latestPage.meta.per_page;

    useEffect(() => {
        if (isLatestPageDetached) refetchPages();
    }, [isLatestPageDetached, refetchPages]);

    const canMarkAsRead = api.read !== undefined;
    const {mutate: markAsRead} = useMutation({
        mutationFn: () => api.read(conversationId, {}, backgroundRequestConfig),
        onSuccess: onRead,
    });

    const latestUnreadMessageId = messages.reduce((latestId, message) => (message.is_mine === 0 && message.read_at === null ? message.id : latestId), null);
    const readMessageIdRef = useRef(0);

    useEffect(() => {
        if (canMarkAsRead && latestUnreadMessageId !== null && latestUnreadMessageId > readMessageIdRef.current) {
            readMessageIdRef.current = latestUnreadMessageId;
            markAsRead();
        }
    }, [canMarkAsRead, latestUnreadMessageId, markAsRead]);

    const distanceFromBottomRef = useRef(0);
    const renderedRangeRef = useRef(null);
    const hasScrollContainer = scrollContainerRef !== undefined;

    useEffect(() => {
        const container = hasScrollContainer ? scrollContainerRef.current : null;
        const scrollTarget = container === null ? window : container;
        const handleScroll = () => {
            const {scrollHeight, scrollTop} = getScrollState(container);
            distanceFromBottomRef.current = scrollHeight - scrollTop;
        };
        scrollTarget.addEventListener('scroll', handleScroll, {passive: true});
        return () => scrollTarget.removeEventListener('scroll', handleScroll);
    }, [hasScrollContainer, scrollContainerRef]);

    useEffect(() => {
        if (hasScrollContainer) return undefined;
        const frameId = requestAnimationFrame(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            distanceFromBottomRef.current = document.documentElement.scrollHeight - window.scrollY;
        });
        return () => cancelAnimationFrame(frameId);
    }, [hasScrollContainer]);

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
