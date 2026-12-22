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

// 수업일지 작성, 수정 화면의 임시저장 내역 바텀시트. Figma 임시저장 내역(1:12131), 다크(31:28285) 390x403.12 기준
// Figma 프로토타입: 임시저장 버튼과 오른쪽 위 시계 아이콘이 아래에서 띄운다(BOTTOM_CENTER, MOVE_IN 0.3초 EASE_OUT). 딤은 검정 45% 다
// 손잡이, 손잡이 둘레, 불러오기가 모두 시트를 닫는다(CLOSE). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
// 손잡이는 공용 SheetHandle 을 쓴다. Figma 손잡이(36x4, #ededed, 다크 #b8b8b8)보다 2px 넓고 색이 조금 다르다. 가운데는 Figma 손잡이 가운데(위 17.99px)에 맞춘다
// 내역: GET /api/trainer/lessons/{id}/journal-drafts (설계 08 화면별 API 61). 시트를 열 때 받고 최근 저장부터 시트 안에서 무한 목록으로 그린다
//   저장 시각은 created_at 의 시분, '방금 전', '7분 전' 도 created_at 으로 센다. 운동 이름과 요약은 서버가 저장 내용에서 고른 값이다 (exercise_name, summary)
//   총평만 저장한 행은 운동 이름이 없어 요약을 첫 줄에 쓴다
// 불러오기는 API 없이 그 저장 내용(content)으로 작성 칸을 채우고 시트를 닫는다 (onLoad)

// PROT / Card (Kind=Exercise 97). 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const cardClassName = 'relative flex h-[68.951px] items-start rounded-[var(--prot-shared-cornerradius-19-329486846923828,19.329px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[10.853px] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 받는 동안 내역 카드 자리. 시각, 운동 이름, 요약 자리를 막대로 그린다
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

// lessonId: 수업 번호, isOpen: 열림 여부, onClose: 닫기, onLoad: 불러오기를 누른 임시저장 한 건을 받는다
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

            {/* Figma 는 내역 목록을 282.27px 높이의 안쪽 스크롤로 그렸다. 내역이 많으면 이 안에서 스크롤한다 */}
            <ul className="mt-[6px] flex h-[282.266px] flex-col gap-[9.999px] overflow-y-auto overscroll-contain pt-[16px] pr-[21.99px] pl-[22.01px]">
                {data === undefined && !isError && [1, 2, 3].map(key => <DraftCardSkeleton key={key}/>)}
                {data !== undefined && getTotal(data) === 0 && <li className="flex-none"><EmptyNotice className="text-center">임시저장한 내용이 없어요</EmptyNotice></li>}
                {data !== undefined && <InfiniteList data={data} renderer={draft => (
                    <li key={draft.id} className={`flex-none ${cardClassName}`}>
                        {/* 저장 시각 칸. Figma 시각 가운데가 칸 가운데(38.95px)이고, 몇 분 전 글자는 0.51px 오른쪽에 있다 */}
                        <span className="flex w-[77.91px] flex-none flex-col items-center pt-[13.244px]">
                            <span className={`font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{formatTime(draft.created_at)}</span>
                            <span className="mt-[3px] pl-[1.02px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatElapsedDays(draft.created_at)}</span>
                        </span>
                        {/* Vertical Divider. 다크 시안은 밝은 선이다 */}
                        <span className="absolute top-1/2 left-[77.18px] h-[35.994px] w-[0.994px] -translate-y-1/2 bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
                        {/* 운동 이름과 저장 내용은 API 값이라 한 줄로 두고 길면 말줄임한다. Figma 저장 내용 칸은 이름보다 4px 오른쪽에서 시작하고 글자를 칸 가운데에 둔다 */}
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
