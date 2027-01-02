'use client';

import {Fragment, useEffect, useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import ConversationMessageContent, {UnsentMessageContent} from "@/components/app/ConversationMessageContent";
import {ConversationReportButton, ConversationReportSheet} from "@/components/app/ConversationReport";
import UserReportReceived from "@/components/user/UserReportReceived";
import {mediumButtonClassName, mediumPrimaryButtonColorClassName, mediumSecondaryButtonColorClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import EmptyNotice from "@/components/app/EmptyNotice";
import {unreadConversationCountQueryKey} from "@/components/user/HomeMessageDot";
import Skeleton from "@/components/app/Skeleton";
import UnsentMessageActions, {sendingMessageClassName} from "@/components/app/UnsentMessageActions";
import InfinitePagination from "@/components/InfinitePagination";
import useConversationCamera from "@/hooks/useConversationCamera";
import useConversationMessages from "@/hooks/useConversationMessages";
import useConversationQueries, {getUserConversationQueryKey, userConversationsQueryKey} from "@/hooks/useConversationQueries";
import useSendConversationMessage from "@/hooks/useSendConversationMessage";
import conversationsApi from "@/lib/api/conversationsApi";
import blocksApi from "@/lib/api/blocksApi";
import {ConversationType, MessageType} from "@/enums/types";
import {IMAGE_UPLOAD_ACCEPT, MESSAGE_MAX_LENGTH} from "@/lib/util/constants";
import {askUnblockRetry, showConfirm} from "@/lib/util/dialog";
import {formatDate, formatMonthDayWeekday, formatTwelveHourTime, formatUserConversationName, getGivenNameInitial, getUserConversationPartner} from "@/lib/util/utils";
import {StateModal} from "@/components/app/FlowScreen";

/*
 * 회원앱 메시지 대화. Figma 메시지 · 김민수 트레이너 · 일지 도착(1:6532, 다크 31:25673), 메시지 · 김민수 트레이너 · 수업 종료(860:21314, 다크 860:21362) 390x844 기준
 * 머리줄 이름과 차단 상태는 GET /api/conversations/{id}, 메시지는 GET /api/conversations/{id}/messages 로 받는다
 * 메시지는 최신순 페이지로 와서 펼친 뒤 오래된 메시지부터 그리고, 맨 위까지 올리면 이전 메시지 페이지를 받는다
 * 받기, 새 메시지 합치기, 자동 읽음(PATCH /api/conversations/{id}/read), 스크롤은 트레이너앱 대화와 같이 쓰는 useConversationQueries, useConversationMessages 가 맡는다
 * 보내기는 낙관적 UI 다 (useSendConversationMessage, 사용자 지시 12-08). 보낸 메시지가 보낸 말풍선 자리에 바로 생기고, 보내지 못하면 아래에 다시 보내기와 삭제가 붙는다
 * 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
 * Figma 는 제목 줄과 아래 입력 줄 사이만 안쪽 스크롤로 그렸다. 웹뷰에서는 문서 스크롤로 두고 제목 줄은 위에 붙이고(sticky) 입력 줄은 아래에 고정한다
 * 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 대화 목록(1:6499)으로 간다
 * Figma 뒤로가기 아이콘은 24px 이지만 BackButton 이 22px 이라 아이콘 가운데를 Figma 자리에 맞춘다
 * 입력칸은 비워 두고 시작한다
 * 머리줄 차단 왼쪽의 신고는 Figma 에 없다 (사용자 지시 12-14 Apple 1.2 심사 대응, ConversationReport)
 */

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 제목 줄, 입력 줄 바탕. Figma 는 바탕 없이 화면 바탕이 보이고 그 아래로 대화가 지나가지 않는다. 스크롤되는 대화를 가리도록 화면 바탕과 같은 색을 둔다
const barBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';

// 날짜 줄 (5월 12일 (수)). 메시지 날짜가 바뀌는 곳마다 그린다. Figma 는 첫 줄만 있어 그 뒤 날짜 줄은 메시지 사이 간격(22px)만큼 띄운다
const dateLineClassName = `relative -left-[0.38px] text-center font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

// 메시지 사이 간격. 날짜 줄 바로 아래 메시지는 Figma 첫 메시지 자리(28.36px)다
const getMessageSpacingClassName = (isAfterDateLine) => (isAfterDateLine ? 'mt-[28.36px]' : 'mt-[22px]');

// 받은 메시지 줄의 프로필 (상대 이름 첫 글자)
const avatarClassName = 'mb-[0.43px] flex size-[32.004px] flex-none items-center justify-center rounded-[16.002px]';

// 말풍선 모서리. 받은 말풍선은 왼쪽 아래, 보낸 말풍선은 오른쪽 아래가 작다
const receivedBubbleRoundClassName = 'rounded-tl-[22.091px] rounded-tr-[22.091px] rounded-br-[22.091px] rounded-bl-[5.523px]';
const sentBubbleRoundClassName = 'rounded-tl-[22.091px] rounded-tr-[22.091px] rounded-br-[5.523px] rounded-bl-[22.091px]';

// 말풍선은 글자 길이에 따라 늘고, 길면 줄바꿈된다. 보낸 글의 줄바꿈은 그대로 보여 준다. 다크 시안은 그림자가 없다
const receivedBubbleClassName = `min-w-0 whitespace-pre-line ${receivedBubbleRoundClassName} border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.686px] pr-[21.619px] pb-[15.552px] pl-[12.619px] font-normal drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none ${bodySmallClassName} ${primaryTextClassName}`;
const sentBubbleClassName = `min-w-0 whitespace-pre-line ${sentBubbleRoundClassName} bg-[var(--prot-color-brand-primary)] pt-[16px] pr-[26.776px] pb-[18px] pl-[14.224px] font-normal text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${bodySmallClassName}`;

// 수업 안내 카드의 버튼 (PROT / Button, Size=Medium). 두 버튼이면 반씩 나눈다
const lessonNoticeButtonClassName = `${mediumButtonClassName} flex-1 text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]`;
const lessonNoticePrimaryButtonClassName = `${lessonNoticeButtonClassName} ${mediumPrimaryButtonColorClassName}`;
const lessonNoticeSecondaryButtonClassName = `${lessonNoticeButtonClassName} ${mediumSecondaryButtonColorClassName}`;

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// conversationId: 주소의 대화 id
export default function UserConversation({conversationId}) {
    const {conversationQuery, messagesQuery} = useConversationQueries({api: conversationsApi, conversationId, conversationQueryKey: getUserConversationQueryKey(conversationId)});
    const {data: conversation, isLoading} = conversationQuery;
    const isTrainerBlocked = Boolean(conversation) && conversation.type === ConversationType.USER_TRAINER && conversation.block_id !== null;
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [report, setReport] = useState(null);
    const [failedSend, setFailedSend] = useState(null);
    // 입력 줄의 글을 다루는 함수 {restore(text), clearIfSame(text)}
    const bodyHandleRef = useRef(null);
    // 입력 줄이 보내고, 메시지 목록이 보내지 못한 메시지를 다시 보내거나 지운다
    const messageSender = useSendConversationMessage({
        api: conversationsApi,
        conversationId,
        conversationQueryKey: getUserConversationQueryKey(conversationId),
        conversationListQueryKey: userConversationsQueryKey,
        onSendFailed: setFailedSend,
    });
    // [대화로 이동] 으로 입력칸에 되돌린 글의 실패 기록. 다음 글을 보낼 때 그 말풍선을 지운다
    const restoredSendRef = useRef(null);
    const send = (params) => {
        if (params.type === MessageType.TEXT && restoredSendRef.current !== null) {
            messageSender.discardFailed(restoredSendRef.current);
            restoredSendRef.current = null;
        }
        messageSender.send(params);
    };
    // 입력칸에 되돌린 글의 말풍선을 다시 보내면 입력칸을 비워 같은 글이 두 번 가지 않게 한다
    const retry = (message) => {
        const restored = restoredSendRef.current;
        if (restored !== null && message.created_at === restored.sentAt && message.params.body === restored.params.body) {
            bodyHandleRef.current.clearIfSame(restored.params.body);
            restoredSendRef.current = null;
        }
        messageSender.retry(message);
    };

    return (
        // Figma 대화 영역 아래 끝에서 화면 아래까지 108.65px (입력 줄 78.57px 포함) 을 비운다
        <div className={`min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] ${isTrainerBlocked ? 'pb-[170px]' : 'pb-[108.65px]'}`}>
            {/* 제목 줄은 Figma 대화 영역이 시작하는 y 68.35 까지다. 제목은 화면 가운데보다 2.09px 오른쪽에 있다 */}
            {/* 상대 이름은 길면 말줄임한다 */}
            <header className={`sticky top-[calc(env(safe-area-inset-top)+var(--vv-top,0px))] z-10 grid grid-cols-[1fr_minmax(0,max-content)_1fr] items-start gap-x-[8px] px-[12px] pt-[12.13px] pb-[30.22px] ${barBackgroundClassName}`}>
                <BackButton fallbackHref="/messages" className="mt-[2.87px] ml-[7px]"/>
                {isLoading && (
                    <div aria-busy="true" className="relative left-[2.09px] py-[4px]">
                        <Skeleton className="h-[18px] w-[120px] rounded-[4px]"/>
                    </div>
                )}
                {/* 다시 받기가 실패해도 받아 둔 값으로 그리도록 상태가 아니라 데이터가 있는지로 그린다 */}
                {conversation && (
                    <>
                        <h1 className={`relative left-[2.09px] truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatUserConversationName(conversation)}</h1>
                        {/* 신고는 대표와의 대화에도 있고, 차단은 회원이 트레이너에게만 해서 대표와의 대화에서는 그리지 않는다 (12 상태 흐름 차단) */}
                        <div className="mt-[5.87px] flex items-center gap-[12px] justify-self-end">
                            <ConversationReportButton isOpen={isReportOpen} onClick={() => setIsReportOpen(true)}/>
                            {conversation.type === ConversationType.USER_TRAINER && <BlockButton conversation={conversation} conversationId={conversationId}/>}
                        </div>
                    </>
                )}
            </header>

            <main className="pr-[15.88px] pl-[16px]">
                {(isLoading || messagesQuery.isLoading) && <ConversationMessagesSkeleton/>}
                {/* 처음 불러오기 실패는 axiosInstance 공통 처리가 맡는다. 참여하지 않은 대화(403)는 상세 요청이 알림을 띄우고, 없는 대화(404)와 서버 오류(5xx)는 다시시도 화면으로 옮긴다 */}
                {/* 다시 받기가 실패해도 받아 둔 메시지가 사라지지 않게 상태가 아니라 데이터가 있는지로 그린다 */}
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
                        onRetry={retry}
                        onDiscard={messageSender.discard}
                    />
                )}
            </main>

            {/* 처음 불러오기에 실패해 대화가 없으면(참여하지 않은 대화) 보낼 곳이 없어 입력 줄을 그리지 않는다. 받는 동안은 고정 요소라 그대로 그린다 */}
            {(isLoading || conversation) && <MessageInputBar isHidden={isTrainerBlocked} blockedText={conversation?.is_trainer_resigned ? '퇴사해서 메시지를 보낼 수 없어요' : conversation?.is_unassigned ? '담당 트레이너에게만 보낼 수 있어요' : null} onSend={send} onBodyErased={() => { restoredSendRef.current = null; }} handleRef={bodyHandleRef}/>}
            {/* 차단한 대화는 입력 줄 자리에 차단 안내와 [차단 해제] 를 둔다 (1837:44352). 입력 줄은 숨겨 두어 쓰던 글이 남는다 */}
            {isTrainerBlocked && <BlockButton conversation={conversation} conversationId={conversationId} isBar/>}

            <ConversationReportSheet isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} api={conversationsApi} conversationId={conversationId} onReported={(reportedAt, reason) => setReport({reportedAt, reason})}/>
            {report && <UserReportReceived target="대화 메시지" {...report} onClose={() => setReport(null)}/>}

            {/* 시안의 전송 실패 창. 닫아도 말풍선 아래의 다시 보내기와 삭제는 남는다 */}
            <StateModal isOpen={failedSend !== null} onClose={() => setFailedSend(null)} title="메시지를 보내지 못했어요" cancelLabel="대화로 이동" onCancel={() => {
                // 쓴 글을 빈 입력칸에 되돌려 고칠 수 있게 한다. 보내지 못한 말풍선은 그 글을 다시 보낼 때 지운다 (안 보내고 나가도 글이 남게)
                if (failedSend.params.type === MessageType.TEXT && bodyHandleRef.current?.restore(failedSend.params.body)) restoredSendRef.current = failedSend;
                setFailedSend(null);
            }} confirmLabel="다시 보내기" onConfirm={() => {
                setFailedSend(null);
                messageSender.retryFailed(failedSend);
            }}>연결 상태를 확인하고 다시 보내거나<br/>대화로 돌아가 내용을 수정할 수 있어요.</StateModal>
        </div>
    );
}

// 머리줄의 차단과 차단 해제. block_id 가 없으면 차단(POST /api/blocks), 있으면 차단 해제(DELETE /api/blocks/{id})
// 차단한 동안은 Figma 차단해제 조각(1:6577) 대로 꺾인 화살표 아이콘과 '해제' 로 그린다
// 차단한 동안은 두 쪽 모두 이 대화에 보낼 수 없다 (정해야할것 12-D). 회원 쪽 입력 줄은 막아둔다 (MessageInputBar)
// 차단과 해제는 시안(회원 · 메시지·알림·검색)의 확인 창으로 한 번 묻는다
// 성공하면 대화 상세를 다시 받을 때까지 누를 수 없게 무효화를 기다린다
function BlockButton({conversation, conversationId, isBar = false}) {
    const queryClient = useQueryClient();
    const isBlocked = conversation.block_id !== null;

    const invalidateBlockState = () => Promise.all([
        queryClient.invalidateQueries({queryKey: getUserConversationQueryKey(conversationId), exact: true}),
        queryClient.invalidateQueries({queryKey: ['blocks']}),
    ]);

    const blockMutation = useMutation({
        mutationFn: () => blocksApi.store({trainer_id: conversation.trainer_id}),
        onSuccess: invalidateBlockState,
    });

    const unblockMutation = useMutation({
        mutationFn: () => blocksApi.destroy(conversation.block_id, {}, {skipErrorPage: true}),
        networkMode: 'always',
        onSuccess: invalidateBlockState,
        onError: (error) => {
            if (!error.response || error.response.status >= 500) askUnblockRetry().then(isRetry => isRetry && unblockMutation.mutate());
            else invalidateBlockState();
        },
    });

    const isPending = blockMutation.isPending || unblockMutation.isPending;

    const handleClick = async () => {
        if (isBlocked) {
            const isUnblockConfirmed = await showConfirm({
                title: '차단을 해제할까요?',
                description: `${formatUserConversationName(conversation)}와 다시\n메시지를 주고받을 수 있어요.`,
                confirmLabel: '차단 해제',
                cancelLabel: '취소',
            });
            if (isUnblockConfirmed) unblockMutation.mutate();
            return;
        }

        const isConfirmed = await showConfirm({
            title: `${formatUserConversationName(conversation)}를 차단할까요?`,
            description: '차단하면 메시지를 주고받을 수 없어요.\n마이의 채팅 설정에서 해제할 수 있어요.',
            confirmLabel: '차단하기',
            cancelLabel: '취소',
        });

        if (isConfirmed) blockMutation.mutate();
    };

    if (isBar) {
        return (
            <div className={`fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[var(--app-max-width)] px-[20px] pt-[24px] pb-[calc(16px+env(safe-area-inset-bottom))] text-center ${barBackgroundClassName}`}>
                <p className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>차단한 트레이너예요</p>
                <p className={`mt-[6px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>차단을 해제하면 다시 대화할 수 있어요.</p>
                <button type="button" onClick={handleClick} disabled={isPending} className={`${primaryButtonClassName} mt-[16px] h-[48px] w-full text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`}>차단 해제</button>
            </div>
        );
    }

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
    const partnerInitial = getGivenNameInitial(getUserConversationPartner(conversation).name);
    const partnerName = formatUserConversationName(conversation);

    const messages = useConversationMessages({
        api: conversationsApi,
        conversationId,
        conversationQueryKey: getUserConversationQueryKey(conversationId),
        data,
        dataUpdatedAt,
        refetchPages,
        // 대화 목록의 읽지 않은 수와 홈 메시지 아이콘의 점(HomeMessageDot)이 바뀐다
        onRead: () => Promise.all([
            queryClient.invalidateQueries({queryKey: userConversationsQueryKey, exact: true}),
            queryClient.invalidateQueries({queryKey: unreadConversationCountQueryKey}),
        ]),
    });

    if (messages.length === 0) {
        return <EmptyNotice className="mt-[9px] text-center">아직 주고받은 메시지가 없어요</EmptyNotice>;
    }

    return (
        <>
            {/* 맨 위까지 올리면 이전 메시지 페이지를 받는다 */}
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            {messages.map((message, index) => {
                const isNewDate = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
                const spacingClassName = getMessageSpacingClassName(isNewDate);

                return (
                    <Fragment key={message.id}>
                        {isNewDate && <p className={`${index === 0 ? 'mt-[9px]' : 'mt-[22px]'} ${dateLineClassName}`}>{formatMonthDayWeekday(message.created_at)}</p>}
                        {message.type === MessageType.LESSON_ENDED || message.type === MessageType.JOURNAL_ARRIVED ? (
                            <LessonNoticeCard message={message} trainerName={partnerName} spacingClassName={spacingClassName}/>
                        ) : message.isUnsent ? (
                            // 보내는 중이거나 보내지 못한 메시지. 보낸 말풍선 자리에 그리고, 보내는 중이면 흐리게, 보내지 못했으면 아래에 다시 보내기와 삭제를 둔다
                            // 트레이너를 차단한 동안은 다시 보내도 서버가 거절해서 다시 보내기를 막는다
                            <div className={spacingClassName}>
                                <div className={`flex justify-end ${message.isSendFailed ? '' : sendingMessageClassName}`}>
                                    <UnsentMessageContent params={message.params} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentBubbleRoundClassName}/>
                                </div>
                                {message.isSendFailed && <UnsentMessageActions className="mt-[6px]" isRetryDisabled={(conversation.type === ConversationType.USER_TRAINER && conversation.block_id !== null) || conversation.is_trainer_resigned === 1 || conversation.is_unassigned === 1} onRetry={() => onRetry(message)} onDiscard={() => onDiscard(message)}/>}
                            </div>
                        ) : message.is_mine ? (
                            // 보낸 메시지. Figma 는 보낸 말풍선에 시각을 그리지 않았다
                            <div className={`${spacingClassName} flex justify-end`}>
                                <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentBubbleRoundClassName}/>
                            </div>
                        ) : (
                            // 받은 메시지. 말풍선 옆에 보낸 시각을 그린다
                            <div className={`${spacingClassName} flex items-end gap-[8px]`}>
                                <span className={`${avatarClassName} bg-[var(--prot-color-brand-primary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${bodySmallClassName}`}>{partnerInitial}</span>
                                <ConversationMessageContent message={message} bubbleClassName={receivedBubbleClassName} photoRoundClassName={receivedBubbleRoundClassName}/>
                                <span className={`flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`}>{formatTwelveHourTime(message.created_at)}</span>
                            </div>
                        )}
                    </Fragment>
                );
            })}
        </>
    );
}

// 수업 안내 카드 (PROT / Card / Patterns, Kind=Lesson journal message, Lesson complete message). 트레이너가 보낸 수업 종료(LESSON_ENDED), 수업일지 도착(JOURNAL_ARRIVED) 메시지다
// 수업일지 도착은 Figma 860:22123(다크 860:22169), 수업 종료는 860:22138(다크 860:22184)이고, [수업일지 열기]는 수업일지확인(1:6274), [만족도 응답]은 수업 만족도(1:8275)로 간다
// 응답한 뒤에도 같은 카드다. 수업 만족도 화면에서 지금 응답을 보고 바꿀 수 있다 (Figma 에 응답한 뒤 카드 모습이 없다)
function LessonNoticeCard({message, trainerName, spacingClassName}) {
    const isJournal = message.type === MessageType.JOURNAL_ARRIVED;

    return (
        <section className={`${spacingClassName} ml-[0.125px] flex flex-col gap-[16px] rounded-[18px] border-[1.381px] border-[var(--prot-color-supporting-e6e8ec)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[#383838] dark:bg-[#202020]`}>
            <div className="flex flex-col gap-[6px] wrap-anywhere">
                <p className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{`${trainerName}, PT ${message.lesson_round}회차`}</p>
                <h2 className={`font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{isJournal ? '수업일지가 도착했어요' : 'PT를 마쳤어요'}</h2>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{isJournal ? '수업일지를 확인하고 만족도를 알려주세요.' : '오늘 수업에 대한 느낌을 알려주세요.'}</p>
            </div>
            <div className="flex gap-[8px]">
                {isJournal && <Link href={`/pt/journal/${message.lesson_id}`} className={lessonNoticeSecondaryButtonClassName}>수업일지 열기</Link>}
                <Link href={`/pt/satisfaction/${message.lesson_id}`} className={lessonNoticePrimaryButtonClassName}>만족도 응답</Link>
            </div>
        </section>
    );
}

// 메시지 입력 줄. 화면에 고정되는 요소라 회원앱 폭 안에 둔다
// 보내기는 POST /api/conversations/{id}/messages 에 글(TEXT, body), 사진은 고른 사진 파일(PHOTO, photo_img)을 보낸다
// 보내기는 트레이너앱 대화와 같은 useSendConversationMessage 다. 보낸 메시지가 대화에 바로 생겨서 입력칸을 바로 비우고, 보내는 동안에도 이어서 보낼 수 있다 (낙관적 UI)
// 사진은 기기의 사진 고르기(갤러리), 카메라는 찍어서 바로 보낸다. Figma 입력 줄에는 사진 버튼만 있어 트레이너앱 대화의 카메라 버튼을 사진 버튼 오른쪽에 더했다 (사용자 지시 12-11, 정해야할것 확정된 것 회원-29)
// isHidden: 상대 트레이너를 차단해 숨길지, onSend(params): 보내기
// blockedText: 보낼 수 없는 상대일 때 입력 줄을 막고 입력칸에 둘 안내. 보낼 수 있으면 null
function MessageInputBar({isHidden, blockedText, onSend, onBodyErased, handleRef}) {
    const [body, setBody] = useState('');
    useEffect(() => {
        handleRef.current = {
            // 입력칸이 비어 있을 때만 되돌린다. 새로 쓰던 글은 덮지 않는다
            restore: (text) => {
                if (body !== '') return false;
                setBody(text);
                return true;
            },
            clearIfSame: (text) => setBody(currentBody => (currentBody === text ? '' : currentBody)),
        };
    }, [body, handleRef]);
    const inputRef = useRef(null);
    const photoInputRef = useRef(null);
    const sendPhoto = (photo) => onSend({type: MessageType.PHOTO, photo_img: photo});
    const camera = useConversationCamera({appName: 'PROT', onPhoto: sendPhoto});
    // 고른 사진을 확인하는 동안 보낸 글이 사진보다 먼저 가지 않게 고른 순서대로 보낸다
    const sendQueueRef = useRef(Promise.resolve());
    const sendInOrder = (send) => {
        sendQueueRef.current = sendQueueRef.current.then(send).catch(console.error);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const message = {type: MessageType.TEXT, body};
        sendInOrder(() => onSend(message));
        setBody('');
        // 보내기 버튼을 눌러도 키보드가 내려가지 않게 입력칸에 다시 둔다
        inputRef.current.focus();
    };

    // 사진을 고르거나 찍으면 바로 보낸다. 같은 사진을 다시 고를 수 있게 고른 값을 비운다
    const handlePhotoChange = (event) => {
        const photo = event.target.files[0];
        event.target.value = '';

        if (photo) sendInOrder(() => checkAndSendPhoto(photo));
    };

    // 읽지 못하는 사진은 보내기 전에 알린다 (Figma '메시지 / 첨부 실패' 1836:28411). createImageBitmap 이 없는 웹뷰는 그대로 보낸다
    const checkAndSendPhoto = async (photo) => {
        try {
            if (typeof createImageBitmap === 'function') (await createImageBitmap(photo)).close();
        } catch {
            // 창의 답을 기다리지 않아야 뒤에 보낸 글이 막히지 않는다
            showConfirm({title: '사진을 첨부하지 못했어요', description: '사진을 불러올 수 없어요.\n다른 사진을 선택하거나 다시 시도해 주세요.', cancelLabel: '닫기', confirmLabel: '다시 선택'})
                .then(isReselecting => isReselecting && photoInputRef.current?.click());
            return;
        }
        sendPhoto(photo);
    };

    return (
        <form onSubmit={handleSubmit} className={`fixed inset-x-0 bottom-[var(--vv-bottom,0px)] z-10 mx-auto ${isHidden ? 'hidden' : 'flex'} h-[calc(78.574px+var(--vv-safe-bottom,env(safe-area-inset-bottom)))] max-w-[var(--app-max-width)] items-start gap-[10px] pt-[12.58px] pr-[15.99px] pb-[var(--vv-safe-bottom,env(safe-area-inset-bottom))] pl-[16px] ${barBackgroundClassName}`}>
            {/* 사진은 기기 사진 선택(파일 입력)으로 고르고, 백엔드가 받는 형식(jpg, jpeg, png, gif, webp)만 고를 수 있게 한다 */}
            <input ref={photoInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={handlePhotoChange} className="hidden"/>
            {/* 카메라: 앱은 기기 카메라, 웹 브라우저와 플러그인이 없는 예전 앱 빌드는 사진 촬영 입력 (휴대폰 브라우저는 카메라, PC 는 사진 고르기가 열린다) */}
            <input ref={camera.captureInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} capture="environment" onChange={handlePhotoChange} className="hidden"/>
            {/* 누르는 영역은 위아래로 44px 까지 넓히고, 옆은 이웃과 겹치지 않게 간격(10px)의 반만 넓힌다 */}
                <button type="button" aria-label="사진" disabled={blockedText !== null} onClick={() => photoInputRef.current.click()} className="relative mt-[10px] block size-[24px] flex-none cursor-pointer disabled:cursor-default disabled:opacity-40 before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[5px]">
                    <ThemeImg src="/images/user-messages/icon_picture.svg" darkSrc="/images/user-messages/icon_picture_dark.svg" width={24} height={24} alt=""/>
                </button>
                {/* 카메라 그림은 트레이너앱 대화 입력 줄의 카메라 그림이다. 기기 카메라를 여는 동안은 누를 수 없다 (카메라가 두 번 뜨지 않게) */}
                <button type="button" aria-label="카메라" onClick={camera.openCamera} disabled={camera.isCameraOpen || blockedText !== null} className={`relative mt-[10px] block size-[24px] flex-none cursor-pointer disabled:cursor-default ${blockedText === null ? '' : 'opacity-40'} before:absolute before:-inset-x-[5px] before:-inset-y-[10px]`}>
                    <ThemeImg src="/images/trainer-messages/icon_camera.svg" darkSrc="/images/trainer-messages/icon_camera_dark.svg" width={24} height={24} alt=""/>
                </button>
            {/* 입력 안내 문구는 Figma 처럼 가운데에 두고, 입력한 글은 왼쪽부터 쓴다 (PROT / Input / Patterns, Kind=Secondary) */}
            <input
                ref={inputRef}
                type="text"
                enterKeyHint="send"
                aria-label="메시지"
                placeholder={blockedText ?? '메시지 입력'}
                disabled={blockedText !== null}
                value={blockedText === null ? body : ''}
                onChange={event => {
                    setBody(event.target.value);
                    // 지워서 비우면 되돌려 둔 글의 실패 기록을 잊는다
                    if (event.target.value === '') onBodyErased();
                }}
                maxLength={MESSAGE_MAX_LENGTH}
                className={`h-[44px] min-w-0 flex-1 rounded-[138.068px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[8px] font-normal outline-none placeholder-shown:text-center placeholder:text-[color:var(--prot-light-text-tertiary)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName} ${primaryTextClassName}`}
            />
            {/* 글이 비어 있으면 보낼 수 없다 (서버 required) */}
            {/* 누를 수 없을 때는 화면 프레임에 없어 Component PROT / Icon Button 의 Disabled 변형대로 불투명도 40% 로 그린다 */}
            <button type="submit" aria-label="보내기" disabled={body.trim() === '' || blockedText !== null} className="mt-[0.35px] flex size-[44.002px] flex-none cursor-pointer items-center justify-center rounded-[22.008px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                <ThemeImg className="flex-none" src="/images/user-messages/icon_send.svg" darkSrc="/images/user-messages/icon_send_dark.svg" width={20.006} height={20.006} alt=""/>
            </button>
        </form>
    );
}

// 로딩 중 대화 자리. 날짜 줄과 받은 말풍선, 보낸 말풍선, 받은 말풍선을 그린다
// 말풍선은 한 줄 높이(받은 말풍선 테두리 포함 54px, 보낸 말풍선 54px)와 같은 모서리로, 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 준다 (날짜 14/20, 시각 12/18)
function ConversationMessagesSkeleton() {
    return (
        <div aria-busy="true">
            <div className="relative -left-[0.38px] mt-[9px] flex justify-center py-[3px]">
                <Skeleton className="h-[14px] w-[84px] rounded-[4px]"/>
            </div>
            <ReceivedMessageSkeleton spacingClassName={getMessageSpacingClassName(true)} bubbleWidthClassName="w-[230px]"/>
            <div className={`${getMessageSpacingClassName(false)} flex justify-end`}>
                <Skeleton className={`h-[54px] w-[240px] max-w-full ${sentBubbleRoundClassName}`}/>
            </div>
            <ReceivedMessageSkeleton spacingClassName={getMessageSpacingClassName(false)} bubbleWidthClassName="w-[180px]"/>
        </div>
    );
}

function ReceivedMessageSkeleton({spacingClassName, bubbleWidthClassName}) {
    return (
        <div className={`${spacingClassName} flex items-end gap-[8px]`}>
            <Skeleton className={avatarClassName}/>
            <Skeleton className={`h-[54px] min-w-0 ${bubbleWidthClassName} ${receivedBubbleRoundClassName}`}/>
            <div className="flex-none py-[3px]">
                <Skeleton className="h-[12px] w-[26px] rounded-[4px]"/>
            </div>
        </div>
    );
}
