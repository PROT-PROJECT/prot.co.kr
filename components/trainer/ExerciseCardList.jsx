'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import ExerciseCard, {ExerciseCardSkeleton} from "@/components/trainer/ExerciseCard";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

// 트레이너앱 운동추가(ExercisePicker)와 기구 라이브러리(ExerciseLibraryPicker)의 운동 카드 목록. 운동 카드(ExerciseCard)를 두 줄 칸(grid-cols-2)에 놓는다
// 운동추가는 지금 센터의 보유 기구로 거르고 기구 라이브러리는 보유 여부를 붙이는 API 라서 서버 값으로 센터를 맞춘 뒤에만 받고(useTrainerCenterStatus), 근무 중인 헬스장이 없으면 그 안내를 그린다
// 받는 동안과 검색어, 부위를 바꿔 새 목록이 올 때까지는 이전 목록(keepPreviousData) 대신 카드 자리를 그린다

// 받는 동안 그리는 카드 자리 수 (두 줄 세 칸)
const skeletonCardIds = [1, 2, 3, 4, 5, 6];

const cardGridClassName = 'mt-[10px] grid grid-cols-2 gap-[12px]';

// queryKey: 목록 쿼리 키 앞부분 (뒤에 검색 조건을 붙인다), fetchExercises: 검색 조건과 page 로 한 페이지를 받는다 (응답 본문)
// params: 주소의 검색어, 부위 (useExerciseSearchParams), emptyText: 검색어, 부위 없이 비었을 때 안내
// isSelected: 고른 운동인지 (운동), onToggle: 운동 카드를 눌렀을 때 (운동), footer: 빈 목록 안내 아래와 목록 끝(다음 페이지가 없을 때)에 둘 것
// isOwned: 이미 보유한 운동인지 (운동). 기구 라이브러리만 넘기고, 운동추가는 모두 보유 기구라 넘기지 않는다
export default function ExerciseCardList({queryKey, fetchExercises, params, emptyText, isSelected, onToggle, isOwned = () => false, footer = null}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...queryKey, params],
        queryFn: ({pageParam}) => fetchExercises({...params, page: pageParam}),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData,
    });
    const isLoading = !isChecked || (hasCenter && (data === undefined || isPlaceholderData) && !isError);
    const isLoaded = hasCenter && !isLoading && data !== undefined;

    return (
        <>
            {isChecked && !hasCenter && <NoCenterNotice className="mt-[10px]"/>}

            {isLoading && (
                <ul aria-busy="true" className={cardGridClassName}>
                    {skeletonCardIds.map(key => <ExerciseCardSkeleton key={key}/>)}
                </ul>
            )}

            {isLoaded && getTotal(data) === 0 && (
                <>
                    <EmptyNotice className="mt-[10px] text-center">{params.word === '' && params.part === '' ? emptyText : '찾는 운동이 없어요'}</EmptyNotice>
                    {footer}
                </>
            )}

            {isLoaded && getTotal(data) > 0 && (
                <>
                    <ul className={cardGridClassName}>
                        <InfiniteList data={data} renderer={exercise => (
                            <ExerciseCard key={exercise.id} exercise={exercise} isSelected={isSelected(exercise)} onToggle={() => onToggle(exercise)} isOwned={isOwned(exercise)}/>
                        )}/>
                    </ul>
                    <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                    {!hasNextPage && footer !== null && <div className="mt-[4px]">{footer}</div>}
                </>
            )}
        </>
    );
}
