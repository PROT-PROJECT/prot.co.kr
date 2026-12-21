'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import Skeleton from "@/components/app/Skeleton";
import {InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType} from "@/enums/types";
import inquiriesApi from "@/lib/api/inquiriesApi";
import {formatDate, getNextPageParam, getTotal} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const listClassName = 'mt-[16.15px] flex flex-col gap-[8px]';

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.46px] pr-[15.12px] pl-[15.69px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const typeBadgeClassName = 'flex h-[20.942px] w-fit max-w-full items-center rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)] px-[5.95px] py-[1.471px]';

const photoListClassName = 'mt-[10px] flex flex-wrap gap-[8px]';

const photoBoxClassName = 'block size-[73.999px] overflow-clip rounded-[11.559px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';

const dateRowClassName = 'mt-[6.64px] flex items-start';

const answerBoxClassName = 'mt-[14.85px] mb-[15.03px] ml-[0.35px] flex items-start rounded-[var(--prot-shared-cornerradius-11-559266090393066,11.559px)] bg-[var(--prot-color-surface-canvas)] pt-[11.5px] pr-[16px] pb-[24px] pl-[13.65px] dark:bg-[var(--prot-dark-background-secondary)]';

const answerTextClassName = 'mt-[0.5px] ml-[10.007px] min-w-0 flex-1';

const pendingRowClassName = 'mt-[11.36px] mb-[9.597px] flex items-start';

const answerTitle = '운영팀 답변';

const skeletonCardStatuses = [InquiryStatus.ANSWERED, InquiryStatus.PENDING, InquiryStatus.ANSWERED];

function ClockIcon() {
    return <ThemeImg className="mt-[3.36px] flex-none" src="/images/user-mypage-inquiry/icon_clock.svg" darkSrc="/images/user-mypage-inquiry/icon_clock_dark.svg" width={13.0042} height={13.0042} alt=""/>;
}

function AnswerIcon() {
    return <Img className="flex-none" src="/images/user-mypage-inquiry/icon_answer.svg" width={7.26307} height={15.9895} alt=""/>;
}

export default function InquiryHistoryList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['inquiries', 'index'],
        queryFn: ({pageParam}) => inquiriesApi.index({page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) return <InquiryHistoryListSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNoticeWithLink className="mt-[16.15px]" notice="아직 문의 내역이 없어요" href="/mypage/inquiry" linkLabel="문의하기" isCentered/>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={inquiry => <InquiryCard key={inquiry.id} inquiry={inquiry}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function InquiryCard({inquiry}) {
    return (
        <li className={cardClassName}>
            <span className={`${typeBadgeClassName} bg-[var(--prot-color-supporting-edede9)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                <span className={`truncate font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{FormatInquiryType[inquiry.type]}</span>
            </span>
            <p className={`mt-[7px] wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{inquiry.title}</p>
            <p className={`mt-[3.14px] wrap-anywhere whitespace-pre-line font-normal select-text ${bodySmallClassName} ${secondaryTextClassName}`}>{inquiry.description}</p>
            {inquiry.photo_imgs.length > 0 && (
                <ul className={photoListClassName}>
                    {inquiry.photo_imgs.map(photo => (
                        <li key={photo.id} className="flex-none">
                            <a href={photo.url} target="_blank" rel="noreferrer" aria-label="첨부 사진 원본 보기" className={photoBoxClassName}>
                                <Img src={photo.url} alt="" className="size-full object-cover"/>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <p className={dateRowClassName}>
                <ClockIcon/>
                <span className={`ml-[5px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${tertiaryTextClassName}`}>{formatDate(inquiry.created_at)}</span>
            </p>

            {inquiry.status === InquiryStatus.ANSWERED ? (
                <div className={answerBoxClassName}>
                    <AnswerIcon/>
                    <div className={answerTextClassName}>
                        <p className={`flex items-start justify-between gap-[8px] font-bold ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                            <span className="min-w-0">{answerTitle}</span>
                            <span className="flex-none whitespace-nowrap">{formatDate(inquiry.answered_at)}</span>
                        </p>
                        <p className={`mt-[8px] wrap-anywhere whitespace-pre-line font-normal select-text ${bodySmallClassName} ${secondaryTextClassName}`}>{inquiry.answer}</p>
                    </div>
                </div>
            ) : (
                <p className={pendingRowClassName}>
                    <span className="mt-[7.43px] size-[6.001px] flex-none rounded-[var(--prot-shared-cornerradius-3-005409002304077,3.005px)] bg-[var(--prot-color-supporting-e0930b)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                    <span className={`ml-[6px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>운영팀이 확인하고 있어요</span>
                </p>
            )}
        </li>
    );
}

function InquiryHistoryListSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {skeletonCardStatuses.map((status, index) => (
                <li key={index} className={`flex flex-col ${cardClassName}`}>
                    <Skeleton className="h-[20.942px] w-[64px] rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)]"/>
                    <Skeleton className="mt-[11px] mb-[4px] h-[16px] w-[200px] max-w-full rounded-[4px]"/>
                    <Skeleton className="mt-[6.14px] mb-[3px] h-[14px] w-[240px] max-w-full rounded-[4px]"/>
                    <div className={dateRowClassName}>
                        <ClockIcon/>
                        <Skeleton className="my-[3px] ml-[5px] h-[12px] w-[64px] rounded-[4px]"/>
                    </div>

                    {status === InquiryStatus.ANSWERED ? (
                        <div className={answerBoxClassName}>
                            <AnswerIcon/>
                            <div className={`flex flex-col ${answerTextClassName}`}>
                                <div className="flex justify-between gap-[8px]">
                                    <Skeleton className="my-[3px] h-[14px] w-[72px] rounded-[4px]"/>
                                    <Skeleton className="my-[3px] h-[14px] w-[76px] rounded-[4px]"/>
                                </div>
                                <Skeleton className="mt-[11px] mb-[3px] h-[14px] w-[220px] max-w-full rounded-[4px]"/>
                            </div>
                        </div>
                    ) : (
                        <div className={pendingRowClassName}>
                            <Skeleton className="my-[3px] h-[14px] w-[150px] rounded-[4px]"/>
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}
