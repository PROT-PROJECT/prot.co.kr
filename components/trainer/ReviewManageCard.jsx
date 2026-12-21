'use client';

import {useEffect, useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import {ReviewMenuButton, ReviewMenuPlaceholder} from "@/components/app/MoreDots";
import ReviewReplyBox from "@/components/app/ReviewReplyBox";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import {inputSheetCancelButtonClassName, inputSheetSubmitButtonClassName} from "@/components/trainer/trainerClassNames";
import trainerReviewsApi from "@/lib/api/trainer/trainerReviewsApi";
import {showConfirm} from "@/lib/util/dialog";
import {REVIEW_MAX_LENGTH} from "@/lib/util/constants";
import {formatMonthDayOrFullDate} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-24-852195739746094,24.852px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.19px] pr-[15.19px] pb-[19.033px] pl-[15.2px] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const iconButtonClassName = 'relative flex size-[34.006px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-80677604675293,13.807px)] border-[1.381px] bg-[var(--prot-color-surface-default)] before:absolute before:-inset-x-[4px] before:-inset-y-[5px] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export default function ReviewManageCard({review, onMenuOpen}) {
    const queryClient = useQueryClient();
    const [isComposerOpen, setIsComposerOpen] = useState(false);
    const [replyText, setReplyText] = useState('');
    const replyInputRef = useRef(null);

    const invalidateReviews = () => queryClient.invalidateQueries({queryKey: ['trainer', 'reviews']});

    const privateMutation = useMutation({
        mutationFn: (isPrivate) => trainerReviewsApi.updatePrivate(review.id, {is_private: isPrivate}),
        onSuccess: invalidateReviews,
    });

    const replyMutation = useMutation({
        mutationFn: (reply) => trainerReviewsApi.reply(review.id, {reply}),
        onSuccess: async () => {
            await invalidateReviews();
            setIsComposerOpen(false);
        },
    });

    const deleteReplyMutation = useMutation({
        mutationFn: () => trainerReviewsApi.deleteReply(review.id),
        onSuccess: async () => {
            await invalidateReviews();
            setIsComposerOpen(false);
        },
    });

    const isPending = privateMutation.isPending || replyMutation.isPending || deleteReplyMutation.isPending;
    const isPrivate = privateMutation.isPending ? privateMutation.variables === 1 : review.is_private === 1;
    const isEditingReply = review.reply !== null;
    const trimmedReplyText = replyText.trim();
    const canSubmitReply = trimmedReplyText !== '' && trimmedReplyText !== review.reply;

    const toggleComposer = () => {
        if (!isComposerOpen) setReplyText(review.reply ?? '');
        setIsComposerOpen(previous => !previous);
    };

    const confirmDeleteReply = async () => {
        const isConfirmed = await showConfirm({
            title: '답글을 삭제할까요?',
            description: '삭제한 답글은 되돌릴 수 없어요.',
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteReplyMutation.mutate();
    };

    useEffect(() => {
        if (!isComposerOpen) return;

        const replyInput = replyInputRef.current;
        replyInput.focus();
        replyInput.setSelectionRange(replyInput.value.length, replyInput.value.length);
    }, [isComposerOpen]);

    return (
        <li>
            <article className={cardClassName}>
                <div className="flex items-end gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <span className={`min-w-0 truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{review.author_name}</span>
                    <span className={`flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`}>{formatMonthDayOrFullDate(review.created_at)}</span>
                    <ReviewMenuButton onClick={onMenuOpen} className="self-center"/>
                </div>

                <p className={`mt-[11.432px] font-normal wrap-anywhere whitespace-pre-line select-text ${bodySmallClassName} ${primaryTextClassName}`}>{review.content}</p>

                {review.reply !== null && <ReviewReplyBox label="내 답글" reply={review.reply} className="mt-[8px]"/>}

                <div className="mt-[12.856px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[13.791px] dark:border-[var(--prot-dark-border-default)]">
                    <div className="flex h-[34.006px] items-center justify-between gap-[12px]">
                        <button type="button" role="switch" aria-checked={isPrivate} onClick={() => privateMutation.mutate(isPrivate ? 0 : 1)} disabled={isPending} className="relative flex flex-none cursor-pointer items-center touch-target disabled:cursor-default">
                            <SwitchTrack isOn={isPrivate} size="medium"/>
                            <span className={`relative -top-[0.72px] ml-[8px] font-semibold whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>나만 보기</span>
                        </button>

                        {isEditingReply ? (
                            <div className="flex flex-none gap-[7.994px]">
                                <button type="button" aria-label="답글 수정" aria-expanded={isComposerOpen} onClick={toggleComposer} disabled={isPending} className={`${iconButtonClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)]`}>
                                    <ThemeImg className="flex-none" src="/images/user-mypage/icon_pencil.svg" darkSrc="/images/user-mypage/icon_pencil_dark.svg" width={18.004} height={18.004} alt=""/>
                                </button>
                                <button type="button" aria-label="답글 삭제" onClick={confirmDeleteReply} disabled={isPending} className={`${iconButtonClassName} border-[var(--prot-color-supporting-eeeff0)]`}>
                                    <ThemeImg className="flex-none" src="/images/trainer-reviews/icon_trash.svg" darkSrc="/images/trainer-reviews/icon_trash_dark.svg" width={18.004} height={18.004} alt=""/>
                                </button>
                            </div>
                        ) : (
                            <button type="button" aria-expanded={isComposerOpen} onClick={toggleComposer} disabled={isPending} className={`relative flex-none cursor-pointer font-bold touch-target whitespace-nowrap disabled:cursor-default ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>답글 달기</button>
                        )}
                    </div>
                </div>
            </article>

            {isComposerOpen && (
                <div className="mx-[2px] mt-[4px] flex flex-col gap-[var(--prot-shared-itemspacing-8,8px)] rounded-[var(--prot-shared-cornerradius-14,14px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[18.133px] pr-[14.143px] pb-[12.143px] pl-[14.143px] focus-within:border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] dark:focus-within:border-[var(--prot-dark-brand-primary)]">
                    <textarea
                        ref={replyInputRef}
                        aria-label={`${review.author_name}님 리뷰에 답글`}
                        value={replyText}
                        maxLength={REVIEW_MAX_LENGTH}
                        onChange={event => setReplyText(event.target.value)}
                        className={`block h-[88px] w-full resize-none bg-transparent pt-[2.62px] font-normal caret-[var(--prot-color-brand-primary)] outline-none select-text dark:caret-[var(--prot-dark-brand-primary)] ${bodySmallClassName} ${primaryTextClassName}`}
                    />
                    <p className={`pt-[var(--prot-shared-paddingtop-8,8px)] text-right font-extrabold whitespace-nowrap text-[11px] leading-[normal] ${primaryTextClassName}`}>{`${replyText.length} / ${REVIEW_MAX_LENGTH}`}</p>
                    <div className="mt-[4px] flex items-start gap-[8px]">
                        <button type="button" onClick={() => setIsComposerOpen(false)} disabled={replyMutation.isPending} className={`${inputSheetCancelButtonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)]`}>취소</button>
                        <button type="button" onClick={() => replyMutation.mutate(replyText)} disabled={!canSubmitReply || isPending} className={inputSheetSubmitButtonClassName}>{isEditingReply ? '저장' : '등록'}</button>
                    </div>
                </div>
            )}
        </li>
    );
}

export function ReviewManageCardSkeleton() {
    return (
        <li>
            <div className={cardClassName}>
                <div className="flex items-end gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <div className="py-[4px]">
                        <Skeleton className="h-[16px] w-[56px] rounded-[4px]"/>
                    </div>
                    <div className="py-[3px]">
                        <Skeleton className="h-[12px] w-[40px] rounded-[4px]"/>
                    </div>
                    <ReviewMenuPlaceholder className="self-center"/>
                </div>
                <div className="mt-[11.432px] flex flex-col gap-[6px] py-[3px]">
                    <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                    <Skeleton className="h-[14px] w-[60%] rounded-[4px]"/>
                </div>
                <div className="mt-[12.856px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[13.791px] dark:border-[var(--prot-dark-border-default)]">
                    <div className="flex h-[34.006px] items-center justify-between gap-[12px]">
                        <div className="flex items-center gap-[8px]">
                            <Skeleton className="h-[26px] w-[44px] rounded-[100px]"/>
                            <Skeleton className="h-[14px] w-[52px] rounded-[4px]"/>
                        </div>
                        <Skeleton className="h-[14px] w-[52px] rounded-[4px]"/>
                    </div>
                </div>
            </div>
        </li>
    );
}
