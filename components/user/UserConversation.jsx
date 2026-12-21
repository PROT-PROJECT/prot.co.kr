'use client';

import {Fragment, useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import ConversationMessageContent, {UnsentMessageContent} from "@/components/app/ConversationMessageContent";
import {ConversationReportButton, ConversationReportSheet} from "@/components/app/ConversationReport";
import {mediumButtonClassName, mediumPrimaryButtonColorClassName, mediumSecondaryButtonColorClassName} from "@/components/app/commonClassNames";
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
import {showConfirm} from "@/lib/util/dialog";
import {formatDate, formatMonthDayWeekday, formatTwelveHourTime, formatUserConversationName, getGivenNameInitial, getUserConversationPartner} from "@/lib/util/utils";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const barBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';

const dateLineClassName = `relative -left-[0.38px] text-center font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

const getMessageSpacingClassName = (isAfterDateLine) => (isAfterDateLine ? 'mt-[28.36px]' : 'mt-[22px]');

const avatarClassName = 'mb-[0.43px] flex size-[32.004px] flex-none items-center justify-center rounded-[16.002px]';

const receivedBubbleRoundClassName = 'rounded-tl-[22.091px] rounded-tr-[22.091px] rounded-br-[22.091px] rounded-bl-[5.523px]';
const sentBubbleRoundClassName = 'rounded-tl-[22.091px] rounded-tr-[22.091px] rounded-br-[5.523px] rounded-bl-[22.091px]';

const receivedBubbleClassName = `min-w-0 whitespace-pre-line ${receivedBubbleRoundClassName} border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.686px] pr-[21.619px] pb-[15.552px] pl-[12.619px] font-normal drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none ${bodySmallClassName} ${primaryTextClassName}`;
const sentBubbleClassName = `min-w-0 whitespace-pre-line ${sentBubbleRoundClassName} bg-[var(--prot-color-brand-primary)] pt-[16px] pr-[26.776px] pb-[18px] pl-[14.224px] font-normal text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${bodySmallClassName}`;

const lessonNoticeButtonClassName = `${mediumButtonClassName} flex-1 text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]`;
const lessonNoticePrimaryButtonClassName = `${lessonNoticeButtonClassName} ${mediumPrimaryButtonColorClassName}`;
const lessonNoticeSecondaryButtonClassName = `${lessonNoticeButtonClassName} ${mediumSecondaryButtonColorClassName}`;

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function UserConversation({conversationId}) {
    const {conversationQuery, messagesQuery} = useConversationQueries({api: conversationsApi, conversationId, conversationQueryKey: getUserConversationQueryKey(conversationId)});
    const {data: conversation, isLoading} = conversationQuery;
    const [isReportOpen, setIsReportOpen] = useState(false);
    const messageSender = useSendConversationMessage({
        api: conversationsApi,
        conversationId,
        conversationQueryKey: getUserConversationQueryKey(conversationId),
        conversationListQueryKey: userConversationsQueryKey,
    });

    return (
        <div className="pb-[108.65px]">
            <header className={`sticky top-[env(safe-area-inset-top)] z-10 grid grid-cols-[1fr_minmax(0,max-content)_1fr] items-start gap-x-[8px] px-[12px] pt-[12.13px] pb-[30.22px] ${barBackgroundClassName}`}>
                <BackButton fallbackHref="/messages" className="mt-[2.87px] ml-[7px]"/>
                {isLoading && (
                    <div aria-busy="true" className="relative left-[2.09px] py-[4px]">
                        <Skeleton className="h-[18px] w-[120px] rounded-[4px]"/>
                    </div>
                )}
                {conversation && (
                    <>
                        <h1 className={`relative left-[2.09px] truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatUserConversationName(conversation)}</h1>
                        <div className="mt-[5.87px] flex items-center gap-[12px] justify-self-end">
                            <ConversationReportButton isOpen={isReportOpen} onClick={() => setIsReportOpen(true)}/>
                            {conversation.type === ConversationType.USER_TRAINER && <BlockButton conversation={conversation} conversationId={conversationId}/>}
                        </div>
                    </>
                )}
            </header>

            <main className="pr-[15.88px] pl-[16px]">
                {(isLoading || messagesQuery.isLoading) && <ConversationMessagesSkeleton/>}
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

            {(isLoading || conversation) && <MessageInputBar isBlocked={Boolean(conversation) && conversation.block_id !== null} onSend={messageSender.send}/>}

            <ConversationReportSheet isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} api={conversationsApi} conversationId={conversationId}/>
        </div>
    );
}

function BlockButton({conversation, conversationId}) {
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
        mutationFn: () => blocksApi.destroy(conversation.block_id),
        onSuccess: invalidateBlockState,
    });

    const isPending = blockMutation.isPending || unblockMutation.isPending;

    const handleClick = async () => {
        if (isBlocked) {
            unblockMutation.mutate();
            return;
        }

        const isConfirmed = await showConfirm({
            title: `${formatUserConversationName(conversation)}를 차단할까요?`,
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
                            <div className={spacingClassName}>
                                <div className={`flex justify-end ${message.isSendFailed ? '' : sendingMessageClassName}`}>
                                    <UnsentMessageContent params={message.params} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentBubbleRoundClassName}/>
                                </div>
                                {message.isSendFailed && <UnsentMessageActions className="mt-[6px]" isRetryDisabled={conversation.block_id !== null} onRetry={() => onRetry(message)} onDiscard={() => onDiscard(message)}/>}
                            </div>
                        ) : message.is_mine ? (
                            <div className={`${spacingClassName} flex justify-end`}>
                                <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentBubbleRoundClassName}/>
                            </div>
                        ) : (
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

function LessonNoticeCard({message, trainerName, spacingClassName}) {
    const isJournal = message.type === MessageType.JOURNAL_ARRIVED;

    return (
        <section className={`${spacingClassName} ml-[0.125px] flex flex-col gap-[16px] rounded-[18px] border-[1.381px] border-[var(--prot-color-supporting-e6e8ec)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[#383838] dark:bg-[#202020]`}>
            <div className="flex flex-col gap-[6px] wrap-anywhere">
                <p className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{`${trainerName}, PT ${message.lesson_round}회차`}</p>
                <h2 className={`font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{isJournal ? '수업일지가 도착했어요' : '오늘 PT를 마쳤어요'}</h2>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{isJournal ? '수업일지를 확인하고 만족도를 알려주세요.' : '오늘 수업에 대한 느낌을 알려주세요.'}</p>
            </div>
            <div className="flex gap-[8px]">
                {isJournal && <Link href={`/pt/journal/${message.lesson_id}`} className={lessonNoticeSecondaryButtonClassName}>수업일지 열기</Link>}
                <Link href={`/pt/satisfaction/${message.lesson_id}`} className={lessonNoticePrimaryButtonClassName}>만족도 응답</Link>
            </div>
        </section>
    );
}

function MessageInputBar({isBlocked, onSend}) {
    const [body, setBody] = useState('');
    const photoInputRef = useRef(null);
    const sendPhoto = (photo) => onSend({type: MessageType.PHOTO, photo_img: photo});
    const camera = useConversationCamera({appName: 'PROT', onPhoto: sendPhoto});

    const handleSubmit = (event) => {
        event.preventDefault();
        onSend({type: MessageType.TEXT, body});
        setBody('');
    };

    const handlePhotoChange = (event) => {
        const photo = event.target.files[0];
        event.target.value = '';

        if (photo) sendPhoto(photo);
    };

    return (
        <form onSubmit={handleSubmit} className={`fixed inset-x-0 bottom-0 z-10 mx-auto flex h-[calc(78.574px+env(safe-area-inset-bottom))] max-w-[var(--app-max-width)] items-start gap-[10px] pt-[12.58px] pr-[15.99px] pb-[env(safe-area-inset-bottom)] pl-[16px] ${barBackgroundClassName}`}>
            <input ref={photoInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={handlePhotoChange} className="hidden"/>
            <input ref={camera.captureInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} capture="environment" onChange={handlePhotoChange} className="hidden"/>
            {!isBlocked && (
                <>
                    <button type="button" aria-label="사진" onClick={() => photoInputRef.current.click()} className="relative mt-[10px] block size-[24px] flex-none cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[5px]">
                        <ThemeImg src="/images/user-messages/icon_picture.svg" darkSrc="/images/user-messages/icon_picture_dark.svg" width={24} height={24} alt=""/>
                    </button>
                    <button type="button" aria-label="카메라" onClick={camera.openCamera} disabled={camera.isCameraOpen} className="relative mt-[10px] block size-[24px] flex-none cursor-pointer disabled:cursor-default before:absolute before:-inset-x-[5px] before:-inset-y-[10px]">
                        <ThemeImg src="/images/trainer-messages/icon_camera.svg" darkSrc="/images/trainer-messages/icon_camera_dark.svg" width={24} height={24} alt=""/>
                    </button>
                </>
            )}
            <input
                type="text"
                aria-label="메시지"
                placeholder={isBlocked ? '차단한 트레이너에게는 보낼 수 없어요' : '메시지 입력'}
                disabled={isBlocked}
                value={isBlocked ? '' : body}
                onChange={event => setBody(event.target.value)}
                maxLength={MESSAGE_MAX_LENGTH}
                className={`h-[44px] min-w-0 flex-1 rounded-[138.068px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[8px] font-normal outline-none placeholder-shown:text-center placeholder:text-[color:var(--prot-light-text-tertiary)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName} ${primaryTextClassName}`}
            />
            <button type="submit" aria-label="보내기" disabled={isBlocked || body.trim() === ''} className="mt-[0.35px] flex size-[44.002px] flex-none cursor-pointer items-center justify-center rounded-[22.008px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                <ThemeImg className="flex-none" src="/images/user-messages/icon_send.svg" darkSrc="/images/user-messages/icon_send_dark.svg" width={20.006} height={20.006} alt=""/>
            </button>
        </form>
    );
}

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
