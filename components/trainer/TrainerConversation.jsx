'use client';

import {Fragment, useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfinitePagination from "@/components/InfinitePagination";
import BackButton from "@/components/app/BackButton";
import ConversationMessageContent, {UnsentMessageContent} from "@/components/app/ConversationMessageContent";
import {ConversationReportButton, ConversationReportSheet} from "@/components/app/ConversationReport";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import UnsentMessageActions, {sendingMessageClassName} from "@/components/app/UnsentMessageActions";
import {fixedBottomClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useConversationCamera from "@/hooks/useConversationCamera";
import useConversationMessages from "@/hooks/useConversationMessages";
import useConversationQueries, {getTrainerConversationQueryKey, trainerConversationsQueryKey} from "@/hooks/useConversationQueries";
import useSendConversationMessage from "@/hooks/useSendConversationMessage";
import {trainerHomeQueryKey} from "@/hooks/useTrainerHomeQuery";
import {ConversationType, FormatTrainerLessonNoticeType, MessageType} from "@/enums/types";
import trainerBlocksApi from "@/lib/api/trainer/trainerBlocksApi";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";
import {IMAGE_UPLOAD_ACCEPT, MESSAGE_MAX_LENGTH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {formatDate, formatMonthDayWeekday, formatTrainerConversationName, formatTwelveHourTime, getNameInitial} from "@/lib/util/utils";

/*
 * 트레이너앱 메시지 대화 상세. Figma 메시지 · 회원 대화 상세(1:11183), 다크(31:27249) 390x844 기준
 * 회원앱 대화(1:6532)와 말풍선 크기, 모서리, 입력 줄(첨부, 카메라, 흰 바탕 띠), 안내 문구 모양이 달라서 화면은 따로 그리고, 받기와 스크롤은 회원앱 대화와 같이 쓰는 useConversationQueries, useConversationMessages 가 맡는다
 * 머리줄 이름과 내가 한 차단(block_id)은 GET /api/trainer/conversations/{id}, 메시지는 GET .../messages (설계 12 화면별 API 52)
 * 회원과의 대화 머리줄 오른쪽에 회원 차단과 해제가 있다 (사용자 지시 12-02 Apple 1.2 심사 대응). Figma 에 없어 회원앱 대화 머리줄의 차단과 같은 모양, 확인 창으로 둔다 (퍼블리싱 결정 트레이너앱.md)
 * 차단 왼쪽에 신고가 있다 (사용자 지시 12-14 Apple 1.2 심사 대응, ConversationReport). 회원앱 대화와 같다
 *   메시지는 최신순 페이지로 와서 펼친 뒤 오래된 메시지부터 그리고, 맨 위까지 올리면 이전 메시지 페이지를 받는다
 *   새 메시지는 웹소켓으로 알림을 받으면 최신 페이지(page 1)만 다시 받아 id 로 합친다. 웹소켓이 붙지 않은 동안은 몇 초마다 다시 받는다 (정해야할것 12-B, useConversationMessages)
 *   상대가 보낸 읽지 않은 메시지가 있으면(대화를 열 때, 새 메시지를 받을 때) PATCH .../read 로 읽음으로 바꾸고 대화 목록과 홈 메시지 점을 다시 받는다
 *   수업 종료가 만든 수업 종료 카드(LESSON_ENDED)는 Figma 대로 가운데 안내 문구 '수업 종료 알림을 회원에게 보냈어요' 로 그린다.
 *   수업일지 작성완료가 만든 수업일지 도착 카드(JOURNAL_ARRIVED)는 Figma 에 없어 같은 모양으로 '수업일지를 회원에게 보냈어요' 로 그린다 (퍼블리싱 결정 트레이너앱.md)
 * 보내기: POST .../messages. 글(TEXT), 첨부(FILE, 아무 파일. 막힌 형식은 서버 문구), 사진과 카메라(PHOTO)
 *   낙관적 UI 다 (useSendConversationMessage, 사용자 지시 12-08). 보낸 메시지가 보낸 말풍선 자리에 바로 생기고, 보내지 못하면 아래에 다시 보내기와 삭제가 붙는다
 *   사진은 기기의 사진 고르기(갤러리)로 고른다 (Figma 에 없어 회원앱 대화의 사진 버튼을 더했다, 사용자 지시 12-11)
 *   카메라는 앱에서 기기 카메라(Capacitor Camera 플러그인)로 찍어 바로 보낸다. 웹 브라우저와 플러그인이 없는 예전 앱 빌드는 사진 촬영 입력(capture)을 연다 (정해야할것 트레이너연동-20, useConversationCamera)
 * 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
 * Figma 는 제목 줄과 아래 입력 줄 사이만 안쪽 스크롤로 그렸다. 회원앱 대화와 같이 문서 스크롤로 두고 제목 줄은 위에 붙이고(sticky) 입력 줄은 아래에 고정한다
 * 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 회원 대화 목록(1:10980)으로 간다
 * Figma 뒤로가기 아이콘은 24px 이지만 BackButton 이 22px 이라 아이콘 가운데를 Figma 자리(30, 26)에 맞춘다
 */

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 보낸 시각. Figma 에서 말풍선 아래 끝보다 0.99px 아래에 붙어 있다
const timeClassName = `relative top-[0.99px] flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

// 말풍선은 글자 길이에 따라 늘고 257.77px(Figma 두 줄 말풍선 폭)에서 줄바꿈된다. 다크 시안은 그림자가 없다
// Figma 두 줄 말풍선은 글자 상자가 고정 폭이라 최대 폭으로 그려져 있다. 글자에 맞춰 줄어드는 한 줄 말풍선(다음 수업 때 폼롤러 가져올게요!)의 오른쪽 여백(20.17px)을 모든 말풍선에 쓴다
// 위아래 여백은 첫 말풍선 값이다 (받은 말풍선은 테두리 1.153px 안쪽 값)
const bubbleClassName = `min-w-0 max-w-[257.77px] whitespace-pre-line wrap-anywhere font-normal drop-shadow-[0px_1.153px_1.153px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${bodySmallClassName}`;
const receivedRoundClassName = 'rounded-tl-[18.452px] rounded-tr-[18.452px] rounded-br-[18.452px] rounded-bl-[4.613px]';
const sentRoundClassName = 'rounded-tl-[18.452px] rounded-tr-[18.452px] rounded-br-[4.613px] rounded-bl-[18.452px]';
const receivedBubbleClassName = `${bubbleClassName} ${receivedRoundClassName} border-[1.153px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[12.2px] pr-[19.017px] pb-[12.141px] pl-[13.43px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;
const sentBubbleClassName = `${bubbleClassName} ${sentRoundClassName} bg-[var(--prot-color-brand-primary)] pt-[12.29px] pr-[20.17px] pb-[13.216px] pl-[14px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

// 제목 줄 바탕. Figma 는 바탕 없이 화면 바탕이 보이고 그 아래로 대화가 지나가지 않는다. 스크롤되는 대화를 가리도록 화면 바탕과 같은 색을 둔다
const headerBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';

// 입력 줄의 + 버튼. 입력칸(43.997px) 가운데에 오게 내린다
const barIconButtonClassName = 'relative mt-[9.999px] block size-[23.999px] before:absolute before:-inset-x-[5px] before:-inset-y-[10px] flex-none cursor-pointer disabled:cursor-default';

// 받은 메시지 줄의 프로필 (상대 이름 첫 글자, 트레이너앱 이니셜 규칙)
const avatarClassName = `flex size-[32.003px] flex-none items-center justify-center rounded-[16.007px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${bodySmallClassName}`;

// 날짜 줄 '5월 12일 (수)'. 메시지 날짜가 바뀌는 곳마다 그린다. Figma 는 첫 줄만 있어 그 뒤 날짜 줄은 메시지 사이 간격(14px)만큼 띄운다
const dateLineClassName = `relative -left-[0.39px] text-center font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

// 메시지 사이 간격. 날짜 줄 바로 아래 메시지는 Figma 첫 메시지 자리(11.29px)다
const getMessageSpacingClassName = (isAfterDateLine) => (isAfterDateLine ? 'mt-[11.29px]' : 'mt-[14px]');

// conversationId: 주소의 대화 id
export default function TrainerConversation({conversationId}) {
    const {conversationQuery, messagesQuery} = useConversationQueries({api: trainerConversationsApi, conversationId, conversationQueryKey: getTrainerConversationQueryKey(conversationId)});
    const {data: conversation, isLoading} = conversationQuery;
    const [isReportOpen, setIsReportOpen] = useState(false);
    // 입력 줄이 보내고, 메시지 목록이 보내지 못한 메시지를 다시 보내거나 지운다
    const messageSender = useSendConversationMessage({
        api: trainerConversationsApi,
        conversationId,
        conversationQueryKey: getTrainerConversationQueryKey(conversationId),
        conversationListQueryKey: trainerConversationsQueryKey,
    });

    return (
        // Figma 대화는 화면보다 짧아서 입력 줄(78.572px)과 24px 만 비운다
        <div className="pb-[102.572px]">
            {/* 제목 줄 아래 여백은 12px 다 (디자인 피드백. Figma 의 61px 는 지나치게 넓었다). 제목은 화면 가운데보다 0.5px 오른쪽에 있고, 상대 이름이 길면 말줄임한다 */}
            <header className={`sticky top-[env(safe-area-inset-top)] z-10 grid grid-cols-[1fr_minmax(0,max-content)_1fr] items-start gap-x-[8px] px-[12px] pt-[12.12px] pb-[12px] ${headerBackgroundClassName}`}>
                <BackButton fallbackHref="/trainer/messages" className="mt-[2.88px] ml-[7px]"/>
                {isLoading && (
                    <div aria-busy="true" className="relative left-[0.5px] py-[4px]">
                        <Skeleton className="h-[18px] w-[80px] rounded-[4px]"/>
                    </div>
                )}
                {/* 다시 받기가 실패해도 받아 둔 값으로 그리도록 상태가 아니라 데이터가 있는지로 그린다 */}
                {conversation && (
                    <>
                        <h1 className={`relative left-[0.5px] truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatTrainerConversationName(conversation)}</h1>
                        {/* 신고는 대표와의 대화에도 있고, 차단은 회원과의 대화에만 있다 */}
                        {/* 제목과 같은 줄에 오게 뒤로가기(2.88px)보다 3px 내린다 (회원앱 대화 머리줄과 같은 간격) */}
                        <div className="mt-[5.88px] flex items-center gap-[12px] justify-self-end">
                            <ConversationReportButton isOpen={isReportOpen} onClick={() => setIsReportOpen(true)}/>
                            {conversation.type === ConversationType.USER_TRAINER && <BlockButton conversation={conversation} conversationId={conversationId}/>}
                        </div>
                    </>
                )}
            </header>

            <main>
                {(isLoading || messagesQuery.isLoading) && <ConversationMessagesSkeleton/>}
                {/* 처음 불러오기 실패는 axiosInstance 공통 처리가 맡는다. 참여하지 않은 대화(403)는 상세 요청이 알림을 띄우고, 없는 대화(404)와 서버 오류(5xx)는 다시시도 화면으로 간다 */}
                {conversation && messagesQuery.data && (
                    <ConversationMessages
                        conversation={conversation}
                        conversationId={conversationId}
                        data={messagesQuery.data}
                        dataUpdatedAt={messagesQuery.dataUpdatedAt}
                        hasNextPage={messagesQuery.hasNextPage}
                        isFetchingNextPage={messagesQuery.isFetchingNextPage}
                        fetchNextPage={messagesQuery.fetchNextPage}
                        refetchPages={messagesQuery.refetch}
                        onRetry={messageSender.retry}
                        onDiscard={messageSender.discard}
                    />
                )}
            </main>

            {/* 처음 불러오기에 실패해 대화가 없으면 보낼 곳이 없어 입력 줄을 그리지 않는다. 받는 동안은 고정 요소라 그대로 그린다 */}
            {/* 대표와의 대화에는 block_id 가 오지 않는다 */}
            {(isLoading || conversation) && <MessageInputBar isBlocked={Boolean(conversation) && conversation.type === ConversationType.USER_TRAINER && conversation.block_id !== null} onSend={messageSender.send}/>}

            <ConversationReportSheet isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} api={trainerConversationsApi} conversationId={conversationId}/>
        </div>
    );
}

// 머리줄의 회원 차단과 차단 해제. block_id 가 없으면 차단(POST /api/trainer/blocks), 있으면 차단 해제(DELETE /api/trainer/blocks/{id})
// 회원앱 대화 머리줄의 차단(Figma 차단해제 조각 1:6577)과 같은 아이콘, 글자로 그린다
// 차단한 동안은 두 쪽 모두 이 대화에 보낼 수 없다 (정해야할것 12-D). 트레이너 쪽 입력 줄은 막아둔다 (MessageInputBar)
// 차단은 공용 확인 모달로 한 번 묻고, 해제는 다시 차단할 수 있어 묻지 않는다 (회원앱과 같다)
// 성공하면 대화 상세를 다시 받을 때까지 누를 수 없게 무효화를 기다린다
function BlockButton({conversation, conversationId}) {
    const queryClient = useQueryClient();
    const isBlocked = conversation.block_id !== null;

    const invalidateBlockState = () => queryClient.invalidateQueries({queryKey: getTrainerConversationQueryKey(conversationId), exact: true});

    const blockMutation = useMutation({
        mutationFn: () => trainerBlocksApi.store({center_user_id: conversation.center_user_id}),
        onSuccess: invalidateBlockState,
    });

    const unblockMutation = useMutation({
        mutationFn: () => trainerBlocksApi.destroy(conversation.block_id),
        onSuccess: invalidateBlockState,
    });

    const isPending = blockMutation.isPending || unblockMutation.isPending;

    const handleClick = async () => {
        if (isBlocked) {
            unblockMutation.mutate();
            return;
        }

        const isConfirmed = await showConfirm({
            title: `${formatTrainerConversationName(conversation)}님을 차단할까요?`,
            description: '차단하면 서로 메시지를 보낼 수 없어요. 대화 화면의 [해제] 버튼으로 언제든 풀 수 있어요.',
            confirmLabel: '차단하기',
            isDestructive: true,
        });

        if (isConfirmed) blockMutation.mutate();
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={isPending}
            aria-label={isBlocked ? '차단 해제' : undefined}
            className="relative flex cursor-pointer items-center gap-[4px] disabled:cursor-default touch-target"
        >
            {isBlocked ? (
                <ThemeImg className="flex-none" src="/images/user-messages/icon_unblock.svg" darkSrc="/images/user-messages/icon_unblock_dark.svg" width={16} height={16} alt=""/>
            ) : (
                <ThemeImg className="flex-none" src="/images/user-messages/icon_block.svg" darkSrc="/images/user-messages/icon_block_dark.svg" width={16} height={16} alt=""/>
            )}
            <span className={`font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{isBlocked ? '해제' : '차단'}</span>
        </button>
    );
}

// 메시지 목록. data: 메시지 무한 목록 (최신순 페이지), dataUpdatedAt: 무한 목록을 받은 시각, refetchPages: 무한 목록의 받아 둔 페이지를 모두 다시 받는다
// onRetry, onDiscard: 보내지 못한 메시지를 다시 보내기, 지우기 (useSendConversationMessage)
function ConversationMessages({conversation, conversationId, data, dataUpdatedAt, hasNextPage, isFetchingNextPage, fetchNextPage, refetchPages, onRetry, onDiscard}) {
    const queryClient = useQueryClient();
    const partnerInitial = getNameInitial(formatTrainerConversationName(conversation));

    const messages = useConversationMessages({
        api: trainerConversationsApi,
        conversationId,
        conversationQueryKey: getTrainerConversationQueryKey(conversationId),
        data,
        dataUpdatedAt,
        refetchPages,
        // 대화 목록의 읽지 않은 수와 홈 메시지 아이콘의 점(홈 API 의 unread_conversation_count)이 바뀐다
        onRead: () => Promise.all([
            queryClient.invalidateQueries({queryKey: trainerConversationsQueryKey, exact: true}),
            queryClient.invalidateQueries({queryKey: trainerHomeQueryKey}),
        ]),
    });

    if (messages.length === 0) return <EmptyNotice className="mt-[5px] text-center">아직 주고받은 메시지가 없어요</EmptyNotice>;

    return (
        <>
            {/* 맨 위까지 올리면 이전 메시지 페이지를 받는다 */}
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            {messages.map((message, index) => {
                const isNewDate = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
                const spacingClassName = getMessageSpacingClassName(isNewDate);

                return (
                    <Fragment key={message.id}>
                        {isNewDate && <p className={`${index === 0 ? 'mt-[5px]' : 'mt-[14px]'} ${dateLineClassName}`}>{formatMonthDayWeekday(message.created_at)}</p>}
                        {message.type === MessageType.LESSON_ENDED || message.type === MessageType.JOURNAL_ARRIVED ? (
                            // 안내 문구 (PROT / Button, Kind=Secondary, Size=Small 모양). Figma 연결이 없어 누르는 동작이 없다
                            // Figma 는 버튼 안쪽 여백 8px 보다 글자가 넓어 글자가 양옆 0.706px 까지 차 있는데, 글자가 칩 끝에 붙어보여서 양옆을 12px 띄운다 (사용자 지시 12-01). 글자 폭을 따라 늘고, 화면이 좁으면 줄을 바꾼다
                            <div className={`${spacingClassName} flex justify-center px-[16px]`}>
                                <p className="flex min-h-[28.855px] items-center rounded-[115.327px] bg-[var(--prot-color-supporting-edede9)] px-[12px] text-center font-normal text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]">{FormatTrainerLessonNoticeType[message.type]}</p>
                            </div>
                        ) : message.isUnsent ? (
                            // 보내는 중이거나 보내지 못한 메시지. 보낸 말풍선 자리에 그린다
                            // 보내는 중이면 보낸 시각과 같이 흐리게 그리고, 보내지 못했으면 시각 대신 아래에 다시 보내기와 삭제를 둔다. 회원을 차단한 동안은 다시 보내기를 막는다
                            <div className={spacingClassName}>
                                <div className={`flex items-end justify-end gap-[7.99px] pr-[12.35px] pl-[16.01px] ${message.isSendFailed ? '' : sendingMessageClassName}`}>
                                    <UnsentMessageContent params={message.params} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                    {!message.isSendFailed && <span className={timeClassName}>{formatTwelveHourTime(message.created_at)}</span>}
                                </div>
                                {message.isSendFailed && (
                                    <UnsentMessageActions
                                        className="mt-[6px] pr-[12.35px]"
                                        isRetryDisabled={conversation.type === ConversationType.USER_TRAINER && conversation.block_id !== null}
                                        onRetry={() => onRetry(message)}
                                        onDiscard={() => onDiscard(message)}
                                    />
                                )}
                            </div>
                        ) : message.is_mine ? (
                            // 보낸 메시지. 보낸 시각은 Figma 대로 말풍선 오른쪽에 둔다
                            <div className={`${spacingClassName} flex items-end justify-end gap-[7.99px] pr-[12.35px] pl-[16.01px]`}>
                                <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                <span className={timeClassName}>{formatTwelveHourTime(message.created_at)}</span>
                            </div>
                        ) : (
                            // 받은 메시지. 프로필 글자와 말풍선, 보낸 시각
                            <div className={`${spacingClassName} flex items-end gap-[7.99px] pr-[12.35px] pl-[16.01px]`}>
                                <span className={avatarClassName}>{partnerInitial}</span>
                                <ConversationMessageContent message={message} bubbleClassName={receivedBubbleClassName} photoRoundClassName={receivedRoundClassName}/>
                                <span className={timeClassName}>{formatTwelveHourTime(message.created_at)}</span>
                            </div>
                        )}
                    </Fragment>
                );
            })}
        </>
    );
}

// 메시지 입력 줄. 화면에 고정되는 요소라 앱 폭 안에 둔다. Figma 대로 흰 바탕(다크는 elevated)과 위 구분선이 있다
// 보내기는 회원앱 대화와 같은 useSendConversationMessage 다. 보낸 메시지가 대화에 바로 생겨서 입력칸을 바로 비우고, 보내는 동안에도 이어서 보낼 수 있다 (낙관적 UI)
// isBlocked: 내가 이 회원을 차단했는지. 차단한 동안은 회원앱 대화와 같이 입력, 보내기를 막고 입력칸에 안내 문구를 둔다
//   첨부, 사진, 카메라 버튼은 숨겨서 입력칸을 넓힌다. 세 버튼을 두면 입력칸이 좁아 안내 문구(14px 183.5px)가 390px 폭에서도 잘린다 (12-11)
//   회원이 나를 차단한 것은 알리지 않아서 보내면 서버 문구('메시지를 보낼 수 없는 회원입니다.')가 알림으로 뜨고 그 메시지는 보내지 못한 메시지로 남는다
// 사진은 기기의 사진 고르기(갤러리)로 고른 사진을 사진(PHOTO)으로 보낸다. Figma 입력 줄에는 첨부, 카메라만 있어 회원앱 대화의 사진 버튼을 첨부와 카메라 사이에 더했다 (사용자 지시 12-11)
//   첨부는 아무 파일이나 파일(FILE)로 보내서, 첨부로 고른 사진은 말풍선에 사진 대신 파일 이름이 보인다
// onSend(params): 보내기
function MessageInputBar({isBlocked, onSend}) {
    const [body, setBody] = useState('');
    const fileInputRef = useRef(null);
    const galleryInputRef = useRef(null);
    const camera = useConversationCamera({appName: 'PROT 트레이너', onPhoto: photo => onSend({type: MessageType.PHOTO, photo_img: photo})});

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    // 카메라: 앱은 기기 카메라, 웹 브라우저는 사진 촬영 입력 (useConversationCamera). 여는 동안은 누를 수 없다
    const menuItems = [
        {label: '첨부', onClick: () => fileInputRef.current.click(), src: '/images/trainer-messages/icon_attach.svg', darkSrc: '/images/trainer-messages/icon_attach_dark.svg'},
        {label: '사진', onClick: () => galleryInputRef.current.click(), src: '/images/user-messages/icon_picture.svg', darkSrc: '/images/user-messages/icon_picture_dark.svg'},
        {label: '카메라', onClick: camera.openCamera, disabled: camera.isCameraOpen, src: '/images/trainer-messages/icon_camera.svg', darkSrc: '/images/trainer-messages/icon_camera_dark.svg'},
    ];

    const handleSubmit = (event) => {
        event.preventDefault();
        onSend({type: MessageType.TEXT, body});
        setBody('');
    };

    // 파일, 사진을 고르면 바로 보낸다. 같은 파일을 다시 고를 수 있게 고른 값을 비운다
    const handleFileChange = (event, type) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;

        onSend(type === MessageType.PHOTO ? {type, photo_img: file} : {type, attachment_file: file});
    };

    return (
        <form onSubmit={handleSubmit} className={`${fixedBottomClassName} z-10 flex h-[calc(78.572px+env(safe-area-inset-bottom))] items-start gap-[10px] border-t-[0.659px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[11.911px] pr-[15.993px] pb-[env(safe-area-inset-bottom)] pl-[16.01px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
            <input ref={fileInputRef} type="file" onChange={event => handleFileChange(event, MessageType.FILE)} className="hidden"/>
            {/* 사진은 백엔드가 받는 형식(jpg, jpeg, png, gif, webp)만 고를 수 있게 한다. 사진 고르기와 사진 촬영 입력이 같다 */}
            <input ref={galleryInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={event => handleFileChange(event, MessageType.PHOTO)} className="hidden"/>
            <input ref={camera.captureInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} capture="environment" onChange={event => handleFileChange(event, MessageType.PHOTO)} className="hidden"/>
            {/* 첨부, 사진, 카메라는 + 버튼 하나로 묶는다 (디자인 피드백). 차단한 동안은 숨긴다 */}
            {!isBlocked && (
                <div className="relative flex-none">
                    <button type="button" aria-label="첨부 메뉴" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen(open => !open)} className={`${barIconButtonClassName} ${primaryTextClassName}`}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${isMenuOpen ? 'rotate-45' : ''}`}>
                            <path d="M12 5v14M5 12h14"/>
                        </svg>
                    </button>
                    {isMenuOpen && (
                        <div className="absolute bottom-[56px] left-0 flex w-[132px] flex-col rounded-[14px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] py-[4px] shadow-lg dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                            {menuItems.map(item => (
                                <button key={item.label} type="button" onClick={() => { setIsMenuOpen(false); item.onClick(); }} disabled={item.disabled} className={`flex h-[44px] cursor-pointer items-center gap-[10px] px-[14px] font-semibold disabled:cursor-default ${bodySmallClassName} ${primaryTextClassName}`}>
                                    <ThemeImg src={item.src} darkSrc={item.darkSrc} width={20} height={20} alt=""/>
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {/* 입력칸은 Figma 에 안내 문구가 없어 비워 둔다. 차단한 동안만 회원앱 대화와 같이 가운데에 안내 문구를 두고 쓰던 글은 숨긴다 */}
            <input
                type="text"
                aria-label="메시지"
                placeholder={isBlocked ? '차단한 회원에게는 보낼 수 없어요' : undefined}
                disabled={isBlocked}
                value={isBlocked ? '' : body}
                onChange={event => setBody(event.target.value)}
                maxLength={MESSAGE_MAX_LENGTH}
                className={`h-[43.997px] min-w-0 flex-1 rounded-[115.327px] border-[1.153px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[15.42px] font-normal outline-none placeholder-shown:text-center placeholder:text-[color:var(--prot-light-text-tertiary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName} ${primaryTextClassName}`}
            />
            {/* 보내기 (PROT / Icon Button, Kind=Icon Button 39). 글이 비어 있으면 보낼 수 없다 (서버 required). 누를 수 없을 때는 Component Disabled 변형대로 불투명도 40% */}
            <button type="submit" aria-label="보내기" disabled={isBlocked || body.trim() === ''} className="flex size-[43.997px] flex-none cursor-pointer items-center justify-center rounded-[22.004px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                {/* 회원앱 대화의 보내기 그림과 같다 (Figma 19.998px, 회원앱 20.006px) */}
                <ThemeImg className="flex-none" src="/images/user-messages/icon_send.svg" darkSrc="/images/user-messages/icon_send_dark.svg" width={19.998} height={19.998} alt=""/>
            </button>
        </form>
    );
}

// 받는 동안 대화 자리. 날짜 줄과 받은 말풍선, 보낸 말풍선, 받은 말풍선을 보낸 시각 자리와 같이 그린다
// 말풍선은 한 줄 높이(받은 말풍선 테두리 포함 46.647px, 보낸 말풍선 45.506px)와 같은 모서리로, 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 둔다
function ConversationMessagesSkeleton() {
    return (
        <div aria-busy="true">
            <div className="relative -left-[0.39px] mt-[5px] flex justify-center py-[3px]">
                <Skeleton className="h-[14px] w-[84px] rounded-[4px]"/>
            </div>
            <ReceivedMessageSkeleton spacingClassName={getMessageSpacingClassName(true)} bubbleWidthClassName="w-[200px]"/>
            <div className={`${getMessageSpacingClassName(false)} flex items-end justify-end gap-[7.99px] pr-[12.35px] pl-[16.01px]`}>
                <Skeleton className={`h-[45.506px] w-[220px] min-w-0 ${sentRoundClassName}`}/>
                <MessageTimeSkeleton/>
            </div>
            <ReceivedMessageSkeleton spacingClassName={getMessageSpacingClassName(false)} bubbleWidthClassName="w-[160px]"/>
        </div>
    );
}

function ReceivedMessageSkeleton({spacingClassName, bubbleWidthClassName}) {
    return (
        <div className={`${spacingClassName} flex items-end gap-[7.99px] pr-[12.35px] pl-[16.01px]`}>
            <Skeleton className="size-[32.003px] flex-none rounded-[16.007px]"/>
            <Skeleton className={`h-[46.647px] min-w-0 ${bubbleWidthClassName} ${receivedRoundClassName}`}/>
            <MessageTimeSkeleton/>
        </div>
    );
}

// 보낸 시각 자리 (caption 12px, 줄 18px). 시각과 같이 0.99px 내린다
function MessageTimeSkeleton() {
    return (
        <div className="relative top-[0.99px] flex-none py-[3px]">
            <Skeleton className="h-[12px] w-[44px] rounded-[4px]"/>
        </div>
    );
}
