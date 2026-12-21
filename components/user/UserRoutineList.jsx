'use client';

import {useRouter} from "next/navigation";
import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {RoutineListSkeleton, routineStartButtonClassName, SelectableRoutineList} from "@/components/app/RoutineList";
import routinesApi from "@/lib/api/routinesApi";
import workoutsApi from "@/lib/api/workoutsApi";
import {requestWorkoutCheckIn} from "@/lib/util/beacon";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const startLabel = '루틴 시작';

export default function UserRoutineList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['routines'],
        queryFn: ({pageParam}) => routinesApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) return <RoutineListSkeleton startLabel={startLabel}/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNotice className="text-center">아직 트레이너가 작성한 루틴이 없어요</EmptyNotice>;
    }

    return (
        <>
            <RoutineCards data={data}/>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function RoutineCards({data}) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const startMutation = useMutation({
        mutationFn: (routineId) => workoutsApi.store({routine_id: routineId}),
        onSuccess: (res) => {
            requestWorkoutCheckIn();
            queryClient.resetQueries({queryKey: ['workouts']});
            queryClient.invalidateQueries({queryKey: ['check-ins']});
            router.push(`/routine/workout?workout_id=${res.data.data.id}`);
        },
    });

    const isStarting = startMutation.isPending || startMutation.isSuccess;

    return (
        <SelectableRoutineList data={data} renderAction={routine => (
            <button type="button" onClick={() => startMutation.mutate(routine.id)} disabled={isStarting} className={`cursor-pointer disabled:cursor-default ${routineStartButtonClassName}`}>
                {startLabel}
            </button>
        )}/>
    );
}
