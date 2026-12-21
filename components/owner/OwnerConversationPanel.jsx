'use client';

import {Fragment, useEffect, useRef, useState} from "react";
import {useInfiniteQuery, useIsMutating, useMutation} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import ConversationMessageContent, {UnsentMessageContent} from "@/components/app/ConversationMessageContent";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import UnsentMessageActions, {sendingMessageClassName} from "@/components/app/UnsentMessageActions";
import OwnerMessagePanel from "@/components/owner/OwnerMessagePanel";
import useAuth from "@/hooks/useAuth";
import useConversationMessages from "@/hooks/useConversationMessages";
import {getMessagesQueryKey, getOwnerConversationQueryKey, getSendMessageMutationKey} from "@/hooks/useConversationQueries";
import useSendConversationMessage from "@/hooks/useSendConversationMessage";
import ownerConversationsApi from "@/lib/api/owner/ownerConversationsApi";
import {MessageType} from "@/enums/types";
import {bodySmallClassName, captionClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {formatDate, formatMeridiemTime, getNextPageParam} from "@/lib/util/utils";

const timeClassName = `flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

const bubbleClassName = `min-w-0 whitespace-pre-line wrap-anywhere font-normal drop-shadow-[0px_1.197px_1.197px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${bodySmallClassName}`;
const receivedRoundClassName = 'rounded-[16.759px] rounded-bl-[4.788px]';
const sentRoundClassName = 'rounded-[16.759px] rounded-br-[4.788px]';
const receivedBubbleClassName = `${bubbleClassName} max-w-[290.73px] ${receivedRoundClassName} border-[1.197px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[12.8px] py-[10.8px] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;
const sentBubbleClassName = `${bubbleClassName} max-w-[291.1px] ${sentRoundClassName} bg-[var(--prot-color-brand-primary)] px-[14px] py-[12px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const dateLineClassName = `text-center font-semibold ${captionClassName} ${tertiaryTextClassName}`;

const getMessageSpacingClassName = (isAfterDateLine, isMine) => {
    if (isAfterDateLine) return 'mt-[12.14px]';
    return isMine ? 'mt-[10px]' : 'mt-[11.83px]';
};

const toOpenKey = (openParams) => (openParams === null ? null : JSON.stringify(openParams));

const getConversationSubtitle = (conversation, isLoading, getSubtitle) => {
    if (conversation !== null) return getSubtitle(conversation);

    return isLoading ? <Skeleton as="span" className="inline-block h-[12px] w-[120px] rounded-[4px] align-middle"/> : null;
};

export default function OwnerConversationPanel({isOpen, onClose, openParams, title, getSubtitle, renderQuickReplies, emptyText, getSendBlockedText}) {
    const scrollRef = useRef(null);
    const openKey = toOpenKey(openParams);

    const [openedConversation, setOpenedConversation] = useState(null);

    const {mutate: openConversation, variables: openingParams, isPending: isOpenPending, isError: isOpenError} = useMutation({
        mutationFn: (params) => ownerConversationsApi.store(params).then(response => response.data.data),
    });
    const conversation = openedConversation !== null && openedConversation.key === openKey ? openedConversation.conversation : null;
    const isOpening = isOpenPending && toOpenKey(openingParams) === openKey;
    const isOpenFailed = isOpenError && openingParams !== undefined && toOpenKey(openingParams) === openKey;

    useEffect(() => {
        if (!isOpen || openKey === null) return;
        openConversation(JSON.parse(openKey), {
            onSuccess: (openedResult) => setOpenedConversation({key: openKey, conversation: openedResult}),
            onError: onClose,
        });
    }, [isOpen, openKey]);

    const conversationId = conversation === null ? null : conversation.id;
    const conversationQueryKey = getOwnerConversationQueryKey(conversationId);

    const messagesQuery = useInfiniteQuery({
        queryKey: getMessagesQueryKey(conversationQueryKey),
        queryFn: ({pageParam}) => ownerConversationsApi.messages(conversationId, {page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: Infinity,
        enabled: isOpen && conversationId !== null,
    });
    const isMessagesReady = messagesQuery.isSuccess && !messagesQuery.isPlaceholderData;
    const isLoading = isOpen && openKey !== null && !isOpenFailed && !isMessagesReady && !messagesQuery.isError;

    const messageSender = useSendConversationMessage({api: ownerConversationsApi, conversationId, conversationQueryKey, conversationListQueryKey: null});
    const sendBlockedText = conversation === null ? null : getSendBlockedText(conversation);
    const isSendDisabled = !isMessagesReady || isOpening || sendBlockedText !== null;
    const isSendingMessage = useIsMutating({mutationKey: getSendMessageMutationKey(conversationQueryKey), exact: true}) > 0;

    const sendText = (body) => messageSender.send({type: MessageType.TEXT, body});
    const sendFile = (file) => messageSender.send({type: MessageType.FILE, attachment_file: file});

    return (
        <OwnerMessagePanel
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            subtitle={getSubtitle === undefined ? null : getConversationSubtitle(conversation, isLoading, getSubtitle)}
            quickReplies={renderQuickReplies && renderQuickReplies({onSend: body => sendText(body), isDisabled: isSendDisabled || isSendingMessage})}
            scrollRef={scrollRef}
            onSendText={sendText}
            onSendFile={sendFile}
            isSendDisabled={isSendDisabled}
            sendBlockedText={sendBlockedText}
        >
            {isLoading && <ConversationMessagesSkeleton/>}
            {isMessagesReady && (
                <ConversationMessages
                    key={conversationId}
                    isOpen={isOpen}
                    conversationId={conversationId}
                    conversationQueryKey={conversationQueryKey}
                    data={messagesQuery.data}
                    dataUpdatedAt={messagesQuery.dataUpdatedAt}
                    hasNextPage={messagesQuery.hasNextPage}
                    isFetchingNextPage={messagesQuery.isFetchingNextPage}
                    fetchNextPage={messagesQuery.fetchNextPage}
                    refetchPages={messagesQuery.refetch}
                    scrollRef={scrollRef}
                    emptyText={emptyText}
                    onRetry={messageSender.retry}
                    onDiscard={messageSender.discard}
                />
            )}
        </OwnerMessagePanel>
    );
}

function ConversationMessages({isOpen, conversationId, conversationQueryKey, data, dataUpdatedAt, hasNextPage, isFetchingNextPage, fetchNextPage, refetchPages, scrollRef, emptyText, onRetry, onDiscard}) {
    const {user: owner} = useAuth('owner');
    const messages = useConversationMessages({
        api: ownerConversationsApi,
        conversationId,
        conversationQueryKey,
        data,
        dataUpdatedAt,
        refetchPages,
        scrollContainerRef: scrollRef,
        isActive: isOpen,
    });

    if (messages.length === 0) {
        return (
            <div className="flex min-h-full items-center justify-center px-[22px]">
                <EmptyNotice className="text-center">{emptyText}</EmptyNotice>
            </div>
        );
    }

    return (
        <>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            {messages.map((message, index) => {
                const isNewDate = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
                const spacingClassName = getMessageSpacingClassName(isNewDate, message.is_mine === 1);

                return (
                    <Fragment key={message.id}>
                        {isNewDate && <p className={`${index === 0 ? '' : 'mt-[16px]'} ${dateLineClassName}`}>{formatDate(message.created_at, '.')}</p>}
                        {message.isUnsent ? (
                            <div className={spacingClassName}>
                                <p className={`pr-[18.99px] text-right font-normal ${captionClassName} ${tertiaryTextClassName}`}>{owner && `${owner.name} 대표`}</p>
                                <div className={`mt-[2px] flex items-end justify-end gap-[7px] pr-[21.99px] pl-[22px] ${message.isSendFailed ? '' : sendingMessageClassName}`}>
                                    {!message.isSendFailed && <span className={timeClassName}>{formatMeridiemTime(message.created_at)}</span>}
                                    <UnsentMessageContent params={message.params} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                </div>
                                {message.isSendFailed && <UnsentMessageActions className="mt-[6px] pr-[21.99px]" onRetry={() => onRetry(message)} onDiscard={() => onDiscard(message)}/>}
                            </div>
                        ) : message.is_mine === 1 ? (
                            <div className={spacingClassName}>
                                <p className={`pr-[18.99px] text-right font-normal ${captionClassName} ${tertiaryTextClassName}`}>{message.sender.name} 대표</p>
                                <div className="mt-[2px] flex items-end justify-end gap-[7px] pr-[21.99px] pl-[22px]">
                                    <span className={timeClassName}>{formatMeridiemTime(message.created_at)}</span>
                                    <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                </div>
                            </div>
                        ) : (
                            <div className={`${spacingClassName} flex items-end gap-[7px] px-[22px]`}>
                                <ConversationMessageContent message={message} bubbleClassName={receivedBubbleClassName} photoRoundClassName={receivedRoundClassName}/>
                                <span className={`relative top-[2px] ${timeClassName}`}>{formatMeridiemTime(message.created_at)}</span>
                            </div>
                        )}
                    </Fragment>
                );
            })}
        </>
    );
}

function ConversationMessagesSkeleton() {
    return (
        <div aria-busy="true">
            <div className="flex justify-center py-[3px]">
                <Skeleton className="h-[12px] w-[72px] rounded-[4px]"/>
            </div>
            <div className={`${getMessageSpacingClassName(true, false)} flex items-end gap-[7px] px-[22px]`}>
                <Skeleton className={`h-[42.6px] w-[200px] min-w-0 ${receivedRoundClassName}`}/>
                <Skeleton className="h-[12px] w-[44px] flex-none rounded-[4px]"/>
            </div>
            <div className={`${getMessageSpacingClassName(false, true)} flex items-end justify-end gap-[7px] pr-[21.99px] pl-[22px]`}>
                <Skeleton className="h-[12px] w-[44px] flex-none rounded-[4px]"/>
                <Skeleton className={`h-[44px] w-[220px] min-w-0 ${sentRoundClassName}`}/>
            </div>
            <div className={`${getMessageSpacingClassName(false, false)} flex items-end gap-[7px] px-[22px]`}>
                <Skeleton className={`h-[42.6px] w-[160px] min-w-0 ${receivedRoundClassName}`}/>
                <Skeleton className="h-[12px] w-[44px] flex-none rounded-[4px]"/>
            </div>
        </div>
    );
}
