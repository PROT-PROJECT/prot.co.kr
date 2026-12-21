'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {FormatInquiryType} from "@/enums/types";
import {formatMonthDayTime, getInquiryAuthorName, getNameInitial} from "@/lib/util/utils";

const quickReplies = ['확인 후 안내드릴게요', '점검 완료했습니다 🙏', '방문 시 도와드릴게요', '검토 후 반영하겠습니다'];

const answerMaxLength = 1000;

const darkGlassClassName = 'dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const answerCardClassName = `flex flex-col rounded-[14.452px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkGlassClassName}`;

export default function InquiryDetail({inquiryId, isEnabled}) {
    const [replyText, setReplyText] = useState('');
    const queryClient = useQueryClient();

    const {data: inquiry, isLoading} = useQuery({
        queryKey: ['owner', 'inquiries', 'detail', inquiryId],
        queryFn: () => ownerInquiriesApi.show(inquiryId).then(response => response.data.data),
        enabled: isEnabled,
    });
    const isSuccess = inquiry !== undefined;
    const centerQuery = useOwnerCenterQuery();

    const answerMutation = useMutation({
        mutationFn: () => ownerInquiriesApi.answer(inquiryId, {answer: replyText.trim()}),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['owner', 'inquiries']}),
            queryClient.invalidateQueries({queryKey: ['owner', 'dashboard', 'kpi']}),
        ]),
        onError: () => queryClient.invalidateQueries({queryKey: ['owner', 'inquiries']}),
    });

    const isAnswered = isSuccess && inquiry.answered_at !== null;
    const authorName = isSuccess ? getInquiryAuthorName(inquiry) : null;

    return (
        <div className="flex h-full w-[484.36px] flex-none flex-col">
            <div aria-busy={isLoading} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[var(--prot-color-supporting-fcfcfc)] px-[27.86px] pt-[24.87px] pb-[27.86px] dark:bg-[var(--prot-dark-background-secondary)]">
                {isSuccess ? (
                    <>
                        <p className="ml-[0.39px] truncate text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{authorName}</p>
                        <p className={`mt-[-0.19px] ml-[0.14px] ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {FormatInquiryType[inquiry.type]}, {formatMonthDayTime(inquiry.created_at)} 접수
                        </p>

                        <div className={`mt-[22.32px] rounded-[18.581px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[20.54px] pr-[31.22px] pb-[21.12px] pl-[21.11px] drop-shadow-[0px_1.032px_1.032px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkGlassClassName}`}>
                            <h3 className="text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{inquiry.title}</h3>
                            <p className={`mt-[16.41px] whitespace-pre-line ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{inquiry.description}</p>
                            {inquiry.photo_imgs.length > 0 && (
                                <div className="mt-[23.57px] flex flex-wrap gap-[8px]">
                                    {inquiry.photo_imgs.map(photo => (
                                        <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" aria-label={`첨부 사진 ${photo.name} 새 창으로 보기`} className="relative size-[98.59px] flex-none overflow-hidden rounded-[12.387px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
                                            <Img src={photo.url} className="size-full object-cover" alt=""/>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : isLoading && (
                    <>
                        <div className="flex h-[var(--prot-titlesmall-lineheight)] items-center">
                            <Skeleton className="h-[60%] w-[72px] rounded-[4px]"/>
                        </div>
                        <div className="mt-[-0.19px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                            <Skeleton className="h-[70%] w-[180px] rounded-[4px]"/>
                        </div>
                        <Skeleton className="mt-[22.32px] h-[160px] rounded-[18.581px]"/>
                    </>
                )}
            </div>

            <div className="flex-none border-t-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[27.86px] pt-[15.19px] pb-[19.27px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                {!isSuccess && isLoading && <Skeleton className="h-[229.7px] rounded-[14.452px]"/>}
                {isAnswered && (
                    <div className={`max-h-[229.7px] ${answerCardClassName} pb-[14.69px]`}>
                        <AnswerSenderRow centerQuery={centerQuery}/>
                        <p className={`mx-[14.69px] mt-[6.11px] min-h-0 flex-1 overflow-y-auto overscroll-contain px-[2.15px] pt-[3px] whitespace-pre-line ${bodySmallClassName} font-normal text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{inquiry.answer}</p>
                        <p className={`mx-[14.69px] mt-[10.72px] px-[2.15px] text-right text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {formatMonthDayTime(inquiry.answered_at)} 답변
                        </p>
                    </div>
                )}
                {isSuccess && !isAnswered && (
                    <>
                        <div className="ml-[0.14px] flex flex-wrap gap-x-[9px] gap-y-[8.43px]">
                            {quickReplies.map(quickReply => (
                                <button
                                    key={quickReply}
                                    type="button"
                                    onClick={() => setReplyText(quickReply)}
                                    className="flex h-[32px] flex-none cursor-pointer items-center justify-center rounded-[8.258px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[6.968px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]"
                                >
                                    {quickReply}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={event => event.preventDefault()} className={`mt-[10.72px] h-[178.445px] ${answerCardClassName}`}>
                            <AnswerSenderRow centerQuery={centerQuery}/>
                            <textarea
                                value={replyText}
                                onChange={event => setReplyText(event.target.value)}
                                maxLength={answerMaxLength}
                                aria-label={`${authorName}님께 보낼 답변`}
                                placeholder={`${authorName}님께 보낼 답변을 작성하세요…`}
                                className={`mx-[14.69px] mt-[6.11px] h-[76.283px] flex-none resize-none bg-transparent px-[2.15px] pt-[3px] ${bodySmallClassName} font-normal text-[color:var(--prot-color-text-primary)] outline-none placeholder:text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                            />
                            <button
                                type="button"
                                onClick={() => answerMutation.mutate()}
                                disabled={!replyText.trim() || answerMutation.isPending}
                                className="mt-[10.72px] mr-[14.69px] flex h-[40.722px] w-[110.399px] flex-none cursor-pointer items-center justify-center gap-[6.123px] self-end rounded-[10.323px] bg-[var(--prot-color-brand-primary)] px-[16px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_4.129px_6.194px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:opacity-45"
                            >
                                <ThemeImg className="h-[18.218px] w-[17.961px] flex-none" src="/images/owner-dashboard/icon_send.svg" darkSrc="/images/owner-dashboard/icon_send_dark.svg" width={18} height={18} alt=""/>
                                답변 전송
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

function AnswerSenderRow({centerQuery}) {
    return (
        <div className="flex flex-none items-start">
            <span className="mt-[13.58px] ml-[15.13px] flex size-[16.426px] flex-none items-center justify-center rounded-[4.521px] bg-[var(--prot-color-surface-brand-subtle)] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-extrabold text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">
                {centerQuery.isSuccess ? getNameInitial(centerQuery.data.name) : ''}
            </span>
            {centerQuery.isSuccess ? (
                <p className={`mt-[9.9px] ml-[4.56px] min-w-0 truncate pr-[14.69px] ${bodySmallClassName} font-bold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{centerQuery.data.name} 운영팀 발송</p>
            ) : (
                <div className="mt-[9.9px] ml-[4.56px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                    <Skeleton className="h-[70%] w-[140px] rounded-[4px]"/>
                </div>
            )}
        </div>
    );
}
