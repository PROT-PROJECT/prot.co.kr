'use client';

import {showToast} from "@/lib/util/toast";
import {showConfirm} from "@/lib/util/dialog";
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

/*
 * 대표 웹 대화 패널. 회원 메시지 패널(UserMessagePanel, 회원 관리03_메시지 1:15136)과 트레이너와 대화 패널(TrainerBoard)이 같이 쓴다 (설계 12 화면별 API 109, 115)
 * 패널 틀(머리줄, 대화 칸, 메시지 입력 줄)은 OwnerMessagePanel 이 그리고, 여기서는 대화 열기, 메시지 받기, 보내기와 말풍선을 맡는다
 * 대화 열기: 패널을 열 때마다 POST /api/owner/conversations (회원 center_user_id, 트레이너 trainer_id). 있으면 그 대화가 온다
 *   같은 상대를 다시 열면 새로 여는 동안 열어 둔 대화를 그대로 보여 주고, 받으면 바꾼다 (부제의 담당 트레이너 이름처럼 그사이 바뀐 값을 받는다)
 *   앱과 이어지지 않은 회원(연동필요)처럼 열 수 없으면 서버 문구('앱에 연동되지 않은 회원입니다.')가 알림으로 뜨고 패널을 닫는다 (정해야할것 12-E)
 *   앱을 탈퇴한 회원, 트레이너와의 대화는 열어서 지난 대화를 보여주고, 첨부, 입력칸, 보내기, 빠른 답장을 막은 뒤 입력칸에 안내를 둔다 (사용자 지시 12-11)
 *     서버도 보내기를 막는다('대화할 수 없는 상대입니다.'). 탈퇴했는지는 대화 열기 응답으로 여는 쪽이 정한다 (getSendBlockedText)
 * 메시지: GET .../messages. 최신순 페이지로 와서 펼친 뒤 오래된 메시지부터 그리고, 대화 칸 맨 위까지 올리면 이전 메시지 페이지를 받는다
 *   새 메시지는 패널이 열려 있는 동안 웹소켓으로 알림을 받으면 최신 페이지(page 1)만 다시 받아 id 로 합친다. 웹소켓이 붙지 않은 동안은 몇 초마다 다시 받는다 (정해야할것 12-B. 회원앱, 트레이너앱 대화와 같은 useConversationMessages)
 *   대표에게는 읽음 API 가 없다. 대표가 보낸 메시지는 회원, 트레이너가 열면 읽음이 된다
 *   받는 동안은 대화 칸에 말풍선 모양 스켈레톤을 두고, 메시지가 없으면 대화 칸 가운데에 안내 한 줄(emptyText)을 둔다
 * 보내기: POST .../messages. 글(TEXT, 빠른 답장 포함)과 첨부 파일(FILE). 회원앱, 트레이너앱 대화와 같은 낙관적 UI 다 (useSendConversationMessage, 사용자 지시 12-08)
 *   보낸 메시지가 보낸 말풍선 자리에 바로 생기고, 보내지 못하면 아래에 다시 보내기와 삭제가 붙는다. 보내는 동안에도 이어서 보낼 수 있다
 *   대화 목록이 없어 최신 페이지만 다시 받고, 입력칸은 패널(OwnerMessagePanel)이 보내자마자 비운다
 * 말풍선은 Figma 회원 메시지 패널 모양이다. 받은 메시지는 왼쪽 흰 말풍선, 보낸 메시지는 오른쪽 브랜드 색 말풍선과 보낸 사람 '박지훈 대표'
 *   날짜 줄 '2026.05.20' 은 메시지 날짜가 바뀌는 곳마다 그리고, 보낸 시각은 '오후 2:14' 다
 */

const timeClassName = `flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

// Figma 말풍선은 한 줄 높이(44px)로 고정돼 있고 글자가 두 줄로 넘쳐 위아래 여백이 2px 뿐이다. 글자 줄 수를 따라 늘고 위아래 여백은 한 줄 말풍선 값(받은 말풍선 테두리 안쪽 10.8px, 보낸 말풍선 12px)으로 둔다
//   말풍선 최대 폭은 Figma 에서 가장 넓은 말풍선(받은 290.73px, 보낸 291.1px)이다. 메시지 안 줄바꿈은 그대로 보여 주고 긴 낱말은 말풍선 안에서 줄을 바꾼다
const bubbleClassName = `min-w-0 whitespace-pre-line wrap-anywhere font-normal drop-shadow-[0px_1.197px_1.197px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${bodySmallClassName}`;
const receivedRoundClassName = 'rounded-[16.759px] rounded-bl-[4.788px]';
const sentRoundClassName = 'rounded-[16.759px] rounded-br-[4.788px]';
const receivedBubbleClassName = `${bubbleClassName} max-w-[290.73px] ${receivedRoundClassName} border-[1.197px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[12.8px] py-[10.8px] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;
const sentBubbleClassName = `${bubbleClassName} max-w-[291.1px] ${sentRoundClassName} bg-[var(--prot-color-brand-primary)] px-[14px] py-[12px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const dateLineClassName = `text-center font-semibold ${captionClassName} ${tertiaryTextClassName}`;

// 메시지 줄 위 간격. Figma 는 날짜 줄 아래 첫 메시지 12.14px, 받은 메시지 사이 11.83px, 보낸 메시지(보낸 사람 줄) 위 10px 다
const getMessageSpacingClassName = (isAfterDateLine, isMine) => {
    if (isAfterDateLine) return 'mt-[12.14px]';
    return isMine ? 'mt-[10px]' : 'mt-[11.83px]';
};

// 대화 열기 요청 값을 비교할 글자. 다른 상대의 패널을 열면 이전 상대의 열기 결과를 쓰지 않는다
const toOpenKey = (openParams) => (openParams === null ? null : JSON.stringify(openParams));

// 부제가 있는 대화의 부제. 대화를 받기 전에는 부제 자리에 스켈레톤을 둔다
const getConversationSubtitle = (conversation, isLoading, getSubtitle) => {
    if (conversation !== null) return getSubtitle(conversation);

    return isLoading ? <Skeleton as="span" className="inline-block h-[12px] w-[120px] rounded-[4px] align-middle"/> : null;
};

// isOpen: 열림, onClose: 닫기
// openParams: 대화 열기 요청 값 ({center_user_id} 또는 {trainer_id}). 처음 열기 전이면 null
// title: 머리줄 제목 (대화 상대), getSubtitle(conversation): 제목 아래 작은 글자 (그 대화에 없으면 null). 부제가 없는 대화(트레이너)는 넘기지 않는다
// renderQuickReplies({onSend, isDisabled}): 메시지 입력 줄 위 빠른 답장 (없으면 그리지 않는다)
// emptyText: 주고받은 메시지가 없을 때 안내 한 줄
// getSendBlockedText(conversation): 보낼 수 없는 상대(앱 탈퇴)면 입력칸에 둘 안내, 보낼 수 있으면 null
export default function OwnerConversationPanel({isOpen, onClose, openParams, title, getSubtitle, renderQuickReplies, emptyText, getSendBlockedText}) {
    const scrollRef = useRef(null);
    const openKey = toOpenKey(openParams);

    // 마지막으로 연 대화 {key, conversation}. 새로 여는 동안(mutation 이 새 결과를 기다리는 동안)에도 같은 상대면 이 대화를 보여 준다
    const [openedConversation, setOpenedConversation] = useState(null);

    // 대화 열기는 패널을 여는 사람의 동작이라 mutation 으로 부른다 (트레이너앱 useOpenTrainerConversation 과 같은 방식)
    const {mutate: openConversation, variables: openingParams, isPending: isOpenPending, isError: isOpenError} = useMutation({
        mutationFn: (params) => ownerConversationsApi.store(params).then(response => response.data.data),
    });
    const conversation = openedConversation !== null && openedConversation.key === openKey ? openedConversation.conversation : null;
    const isOpening = isOpenPending && toOpenKey(openingParams) === openKey;
    const isOpenFailed = isOpenError && openingParams !== undefined && toOpenKey(openingParams) === openKey;

    // 패널을 열거나 상대가 바뀔 때 그 상대와의 대화를 연다. 열 수 없으면(연동필요 회원 등) 알림 뒤 패널을 닫는다
    // 열기 결과가 바뀔 때마다 다시 열지 않게 여는 때만 본다. 결과는 이번 열기에만 받는다 (그사이 다른 상대를 열었으면 앞 결과는 버린다)
    useEffect(() => {
        if (!isOpen || openKey === null) return;
        openConversation(JSON.parse(openKey), {
            onSuccess: (openedResult) => setOpenedConversation({key: openKey, conversation: openedResult}),
            onError: onClose,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, openKey]);

    const conversationId = conversation === null ? null : conversation.id;
    const conversationQueryKey = getOwnerConversationQueryKey(conversationId);

    // 받아 둔 이전 페이지는 다시 받지 않는다 (staleTime Infinity). 새 메시지는 useConversationMessages 의 최신 페이지 쿼리가 받는다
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

    const messageSender = useSendConversationMessage({
        api: ownerConversationsApi, conversationId, conversationQueryKey, conversationListQueryKey: null,
        onSent: () => showToast('메시지를 보냈습니다.'),
        onSendFailed: async (variables) => {
            const isRetry = await showConfirm({title: '메시지를 보내지 못했습니다', description: '네트워크 상태를 확인하고 다시 시도해 주세요.', confirmLabel: '다시 보내기'});
            if (isRetry) messageSender.retryFailed(variables);
        },
    });
    // 앱을 탈퇴한 상대면 보낼 수 없다는 안내. 대화를 받기 전에는 아직 모른다 (그동안은 받는 중이라 막혀있다)
    // 같은 상대를 다시 여는 동안에는 열어둔 대화를 보여주지만, 패널을 닫은 사이 탈퇴했을 수 있어 새 열기 결과를 받을 때까지 보내기를 막는다
    const sendBlockedText = conversation === null ? null : getSendBlockedText(conversation);
    const isSendDisabled = !isMessagesReady || isOpening || sendBlockedText !== null;
    // 빠른 답장은 누르면 바로 보내서, 두 번 눌러 같은 글이 두 번 가지 않게 보내는 메시지가 있는 동안 막는다 (입력칸은 보내자마자 비워서 막지 않는다)
    const isSendingMessage = useIsMutating({mutationKey: getSendMessageMutationKey(conversationQueryKey), exact: true}) > 0;

    // 빠른 답장도 같은 글 보내기다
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
            {/* 대화가 바뀌면 스크롤 기준을 처음부터 다시 잡게 대화마다 새로 그린다 */}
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

// 메시지 목록. data: 메시지 무한 목록 (최신순 페이지), dataUpdatedAt: 무한 목록을 받은 시각, refetchPages: 받아 둔 페이지를 모두 다시 받는다
// scrollRef: 대화 칸 (안쪽 스크롤), onRetry, onDiscard: 보내지 못한 메시지를 다시 보내기, 지우기 (useSendConversationMessage)
function ConversationMessages({isOpen, conversationId, conversationQueryKey, data, dataUpdatedAt, hasNextPage, isFetchingNextPage, fetchNextPage, refetchPages, scrollRef, emptyText, onRetry, onDiscard}) {
    // 보내는 중, 보내지 못한 메시지의 보낸 사람 줄은 로그인한 대표 이름이다 (보낸 메시지의 sender.name 과 같다)
    // 로그아웃하거나 401 이면 로그인 화면으로 옮기기 전에 내 정보가 먼저 지워져(null) 이름을 비운다. 닫은 패널도 메시지를 그려둔 채라 이 줄이 다시 그려진다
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

    // 빈 안내는 대화 칸 가운데에 둔다. 상대 이름이 들어가 길면 줄을 바꾼다
    if (messages.length === 0) {
        return (
            <div className="flex min-h-full items-center justify-center px-[22px]">
                <EmptyNotice className="text-center">{emptyText}</EmptyNotice>
            </div>
        );
    }

    return (
        <>
            {/* 맨 위까지 올리면 이전 메시지 페이지를 받는다 */}
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            {messages.map((message, index) => {
                const isNewDate = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
                const spacingClassName = getMessageSpacingClassName(isNewDate, message.is_mine === 1);

                return (
                    <Fragment key={message.id}>
                        {isNewDate && <p className={`${index === 0 ? '' : 'mt-[16px]'} ${dateLineClassName}`}>{formatDate(message.created_at, '.')}</p>}
                        {message.isUnsent ? (
                            // 보내는 중이거나 보내지 못한 메시지. 보낸 메시지 자리에 그린다
                            // 보내는 중이면 보낸 시각과 같이 흐리게 그리고, 보내지 못했으면 시각 대신 아래에 다시 보내기와 삭제를 둔다
                            <div className={spacingClassName}>
                                <p className={`pr-[18.99px] text-right font-normal ${captionClassName} ${tertiaryTextClassName}`}>{owner && `${owner.name} 대표`}</p>
                                <div className={`mt-[2px] flex items-end justify-end gap-[7px] pr-[21.99px] pl-[22px] ${message.isSendFailed ? '' : sendingMessageClassName}`}>
                                    {!message.isSendFailed && <span className={timeClassName}>{formatMeridiemTime(message.created_at)}</span>}
                                    <UnsentMessageContent params={message.params} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                </div>
                                {message.isSendFailed && <UnsentMessageActions className="mt-[6px] pr-[21.99px]" onRetry={() => onRetry(message)} onDiscard={() => onDiscard(message)}/>}
                            </div>
                        ) : message.is_mine === 1 ? (
                            // 보낸 메시지. 보낸 사람(대표) 줄 아래 보낸 시각과 말풍선을 둔다
                            <div className={spacingClassName}>
                                <p className={`pr-[18.99px] text-right font-normal ${captionClassName} ${tertiaryTextClassName}`}>{message.sender.name} 대표</p>
                                <div className="mt-[2px] flex items-end justify-end gap-[7px] pr-[21.99px] pl-[22px]">
                                    <span className={timeClassName}>{formatMeridiemTime(message.created_at)}</span>
                                    <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                </div>
                            </div>
                        ) : (
                            // 받은 메시지. 보낸 시각은 Figma 대로 말풍선 오른쪽 아래 끝보다 2px 아래에 붙인다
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

// 받는 동안 대화 자리. 날짜 줄과 받은 말풍선, 보낸 말풍선, 받은 말풍선을 보낸 시각 자리와 같이 그린다 (한 줄 말풍선 높이)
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
