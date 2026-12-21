'use client';

import {useId} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import SheetHandle from "@/components/app/SheetHandle";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatElapsedDays, formatTime, getNextPageParam, getTotal} from "@/lib/util/utils";

const cardClassName = 'relative flex h-[68.951px] items-start rounded-[var(--prot-shared-cornerradius-19-329486846923828,19.329px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[10.853px] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

function DraftCardSkeleton() {
    return (
        <li className={cardClassName}>
            <span className="flex w-[77.91px] flex-none flex-col items-center gap-[7px] pt-[16.244px]">
                <Skeleton className="h-[16px] w-[44px] rounded-[4px]"/>
                <Skeleton className="h-[12px] w-[36px] rounded-[4px]"/>
            </span>
            <span className="ml-[12.275px] flex min-w-0 flex-1 flex-col gap-[11px] pt-[16.091px]">
                <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
                <Skeleton className="h-[14px] w-[140px] rounded-[4px]"/>
            </span>
        </li>
    );
}

export default function LessonDraftSheet({lessonId, isOpen, onClose, onLoad}) {
    const titleId = useId();
    const {data, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'lessons', lessonId, 'journal-drafts'],
        queryFn: ({pageParam}) => trainerLessonsApi.journalDrafts(lessonId, {page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen,
        staleTime: 0,
    });

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="rounded-t-[33.136px] bg-[var(--prot-color-surface-default)] pt-[49px] pb-[calc(14.29px+env(safe-area-inset-bottom))] drop-shadow-[0px_16.568px_27.614px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={onClose} className="top-[5.99px]"/>

            <div className="px-[22.01px]">
                <h2 id={titleId} className={`font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>임시저장 내역</h2>
                <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>저장 시점을 골라 이어서 작성할 수 있어요.</p>
            </div>

            <ul className="mt-[6px] flex h-[282.266px] flex-col gap-[9.999px] overflow-y-auto overscroll-contain pt-[16px] pr-[21.99px] pl-[22.01px]">
                {data === undefined && !isError && [1, 2, 3].map(key => <DraftCardSkeleton key={key}/>)}
                {data !== undefined && getTotal(data) === 0 && <li className="flex-none"><EmptyNotice className="text-center">임시저장한 내용이 없어요</EmptyNotice></li>}
                {data !== undefined && <InfiniteList data={data} renderer={draft => (
                    <li key={draft.id} className={`flex-none ${cardClassName}`}>
                        <span className="flex w-[77.91px] flex-none flex-col items-center pt-[13.244px]">
                            <span className={`font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{formatTime(draft.created_at)}</span>
                            <span className="mt-[3px] pl-[1.02px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatElapsedDays(draft.created_at)}</span>
                        </span>
                        <span className="absolute top-1/2 left-[77.18px] h-[35.994px] w-[0.994px] -translate-y-1/2 bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
                        <span className="ml-[12.275px] flex min-w-0 flex-1 flex-col pt-[13.091px]">
                            {draft.exercise_name !== null && <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{draft.exercise_name}</span>}
                            <span className={`${draft.exercise_name === null ? '' : 'mt-[5.043px]'} flex justify-center pl-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                                <span className="min-w-0 truncate">{draft.summary}</span>
                            </span>
                        </span>
                        <button type="button" onClick={() => onLoad(draft)} className="relative ml-[16px] flex-none cursor-pointer self-center font-extrabold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">불러오기</button>
                    </li>
                )}/>}
                {data !== undefined && <li className="flex-none"><InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/></li>}
            </ul>
        </BottomSheet>
    );
}
