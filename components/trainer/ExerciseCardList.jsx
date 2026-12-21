'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import ExerciseCard, {ExerciseCardSkeleton} from "@/components/trainer/ExerciseCard";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const skeletonCardIds = [1, 2, 3, 4, 5, 6];

const cardGridClassName = 'mt-[10px] grid grid-cols-2 gap-[12px]';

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
