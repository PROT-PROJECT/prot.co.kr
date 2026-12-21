'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {RoutineListSkeleton, SelectableRoutineList} from "@/components/app/RoutineList";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import trainerRoutinesApi from "@/lib/api/trainer/trainerRoutinesApi";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

export default function TrainerRoutineList({centerUserId, onlySaved = false, startLabel, renderAction, emptyNotice, emptyLink = null}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError: isUserError, isFetching: isUserFetching} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const params = onlySaved ? {center_user_id: centerUserId, is_draft: 0} : {center_user_id: centerUserId};
    const {data, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'routines', params],
        queryFn: ({pageParam}) => trainerRoutinesApi.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData && trainerUser !== undefined && !isUserFetching && !isUserError,
    });

    if (isChecked && !hasCenter) return <NoCenterNotice/>;
    if (isError || isUserError) return null;
    if (data === undefined) return <RoutineListSkeleton startLabel={startLabel}/>;
    if (getTotal(data) === 0) {
        return emptyLink === null
            ? <EmptyNotice className="text-center">{emptyNotice}</EmptyNotice>
            : <EmptyNoticeWithLink notice={emptyNotice} href={emptyLink.href} linkLabel={emptyLink.label} isCentered/>;
    }

    return (
        <>
            <SelectableRoutineList data={data} renderAction={renderAction}/>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
