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

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const timeClassName = `relative top-[0.99px] flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

const bubbleClassName = `min-w-0 max-w-[257.77px] whitespace-pre-line wrap-anywhere font-normal drop-shadow-[0px_1.153px_1.153px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${bodySmallClassName}`;
const receivedRoundClassName = 'rounded-tl-[18.452px] rounded-tr-[18.452px] rounded-br-[18.452px] rounded-bl-[4.613px]';
const sentRoundClassName = 'rounded-tl-[18.452px] rounded-tr-[18.452px] rounded-br-[4.613px] rounded-bl-[18.452px]';
const receivedBubbleClassName = `${bubbleClassName} ${receivedRoundClassName} border-[1.153px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[12.2px] pr-[19.017px] pb-[12.141px] pl-[13.43px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;
const sentBubbleClassName = `${bubbleClassName} ${sentRoundClassName} bg-[var(--prot-color-brand-primary)] pt-[12.29px] pr-[20.17px] pb-[13.216px] pl-[14px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const headerBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';

const barIconButtonClassName = 'relative mt-[9.999px] block size-[23.999px] before:absolute before:-inset-x-[5px] before:-inset-y-[10px] flex-none cursor-pointer disabled:cursor-default';

const avatarClassName = `flex size-[32.003px] flex-none items-center justify-center rounded-[16.007px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${bodySmallClassName}`;

const dateLineClassName = `relative -left-[0.39px] text-center font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

const getMessageSpacingClassName = (isAfterDateLine) => (isAfterDateLine ? 'mt-[11.29px]' : 'mt-[14px]');

export default function TrainerConversation({conversationId}) {
    const {conversationQuery, messagesQuery} = useConversationQueries({api: trainerConversationsApi, conversationId, conversationQueryKey: getTrainerConversationQueryKey(conversationId)});
    const {data: conversation, isLoading} = conversationQuery;
    const [isReportOpen, setIsReportOpen] = useState(false);
    const messageSender = useSendConversationMessage({
        api: trainerConversationsApi,
        conversationId,
        conversationQueryKey: getTrainerConversationQueryKey(conversationId),
        conversationListQueryKey: trainerConversationsQueryKey,
    });

    return (
        <div className="pb-[102.572px]">
            <header className={`sticky top-[env(safe-area-inset-top)] z-10 grid grid-cols-[1fr_minmax(0,max-content)_1fr] items-start gap-x-[8px] px-[12px] pt-[12.12px] pb-[60.88px] ${headerBackgroundClassName}`}>
                <BackButton fallbackHref="/trainer/messages" className="mt-[2.88px] ml-[7px]"/>
                {isLoading && (
                    <div aria-busy="true" className="relative left-[0.5px] py-[4px]">
                        <Skeleton className="h-[18px] w-[80px] rounded-[4px]"/>
                    </div>
                )}
                {conversation && (
                    <>
                        <h1 className={`relative left-[0.5px] truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatTrainerConversationName(conversation)}</h1>
                        <div className="mt-[5.88px] flex items-center gap-[12px] justify-self-end">
                            <ConversationReportButton isOpen={isReportOpen} onClick={() => setIsReportOpen(true)}/>
                            {conversation.type === ConversationType.USER_TRAINER && <BlockButton conversation={conversation} conversationId={conversationId}/>}
                        </div>
                    </>
                )}
            </header>

            <main>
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

            {(isLoading || conversation) && <MessageInputBar isBlocked={Boolean(conversation) && conversation.type === ConversationType.USER_TRAINER && conversation.block_id !== null} onSend={messageSender.send}/>}

            <ConversationReportSheet isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} api={trainerConversationsApi} conversationId={conversationId}/>
        </div>
    );
}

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
        onRead: () => Promise.all([
            queryClient.invalidateQueries({queryKey: trainerConversationsQueryKey, exact: true}),
            queryClient.invalidateQueries({queryKey: trainerHomeQueryKey}),
        ]),
    });

    if (messages.length === 0) return <EmptyNotice className="mt-[5px] text-center">아직 주고받은 메시지가 없어요</EmptyNotice>;

    return (
        <>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            {messages.map((message, index) => {
                const isNewDate = index === 0 || formatDate(messages[index - 1].created_at) !== formatDate(message.created_at);
                const spacingClassName = getMessageSpacingClassName(isNewDate);

                return (
                    <Fragment key={message.id}>
                        {isNewDate && <p className={`${index === 0 ? 'mt-[5px]' : 'mt-[14px]'} ${dateLineClassName}`}>{formatMonthDayWeekday(message.created_at)}</p>}
                        {message.type === MessageType.LESSON_ENDED || message.type === MessageType.JOURNAL_ARRIVED ? (
                            <div className={`${spacingClassName} flex justify-center px-[16px]`}>
                                <p className="flex min-h-[28.855px] items-center rounded-[115.327px] bg-[var(--prot-color-supporting-edede9)] px-[12px] text-center font-normal text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]">{FormatTrainerLessonNoticeType[message.type]}</p>
                            </div>
                        ) : message.isUnsent ? (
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
                            <div className={`${spacingClassName} flex items-end justify-end gap-[7.99px] pr-[12.35px] pl-[16.01px]`}>
                                <ConversationMessageContent message={message} bubbleClassName={sentBubbleClassName} photoRoundClassName={sentRoundClassName}/>
                                <span className={timeClassName}>{formatTwelveHourTime(message.created_at)}</span>
                            </div>
                        ) : (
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

function MessageInputBar({isBlocked, onSend}) {
    const [body, setBody] = useState('');
    const fileInputRef = useRef(null);
    const galleryInputRef = useRef(null);
    const camera = useConversationCamera({appName: 'PROT 트레이너', onPhoto: photo => onSend({type: MessageType.PHOTO, photo_img: photo})});

    const handleSubmit = (event) => {
        event.preventDefault();
        onSend({type: MessageType.TEXT, body});
        setBody('');
    };

    const handleFileChange = (event, type) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;

        onSend(type === MessageType.PHOTO ? {type, photo_img: file} : {type, attachment_file: file});
    };

    return (
        <form onSubmit={handleSubmit} className={`${fixedBottomClassName} z-10 flex h-[calc(78.572px+env(safe-area-inset-bottom))] items-start gap-[10px] border-t-[0.659px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[11.911px] pr-[15.993px] pb-[env(safe-area-inset-bottom)] pl-[16.01px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
            <input ref={fileInputRef} type="file" onChange={event => handleFileChange(event, MessageType.FILE)} className="hidden"/>
            <input ref={galleryInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={event => handleFileChange(event, MessageType.PHOTO)} className="hidden"/>
            <input ref={camera.captureInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} capture="environment" onChange={event => handleFileChange(event, MessageType.PHOTO)} className="hidden"/>
            {!isBlocked && (
                <>
                    <button type="button" aria-label="첨부" onClick={() => fileInputRef.current.click()} className={barIconButtonClassName}>
                        <ThemeImg src="/images/trainer-messages/icon_attach.svg" darkSrc="/images/trainer-messages/icon_attach_dark.svg" width={23.999} height={23.999} alt=""/>
                    </button>
                    <button type="button" aria-label="사진" onClick={() => galleryInputRef.current.click()} className={barIconButtonClassName}>
                        <ThemeImg src="/images/user-messages/icon_picture.svg" darkSrc="/images/user-messages/icon_picture_dark.svg" width={23.999} height={23.999} alt=""/>
                    </button>
                    <button type="button" aria-label="카메라" onClick={camera.openCamera} disabled={camera.isCameraOpen} className={barIconButtonClassName}>
                        <ThemeImg src="/images/trainer-messages/icon_camera.svg" darkSrc="/images/trainer-messages/icon_camera_dark.svg" width={23.999} height={23.999} alt=""/>
                    </button>
                </>
            )}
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
            <button type="submit" aria-label="보내기" disabled={isBlocked || body.trim() === ''} className="flex size-[43.997px] flex-none cursor-pointer items-center justify-center rounded-[22.004px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                <ThemeImg className="flex-none" src="/images/user-messages/icon_send.svg" darkSrc="/images/user-messages/icon_send_dark.svg" width={19.998} height={19.998} alt=""/>
            </button>
        </form>
    );
}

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

function MessageTimeSkeleton() {
    return (
        <div className="relative top-[0.99px] flex-none py-[3px]">
            <Skeleton className="h-[12px] w-[44px] rounded-[4px]"/>
        </div>
    );
}
