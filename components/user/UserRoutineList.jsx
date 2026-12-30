'use client';

import {useRouter} from "next/navigation";
import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import {RoutineListSkeleton, routineStartButtonClassName, SelectableRoutineList} from "@/components/app/RoutineList";
import UserEmptyState from "@/components/user/UserEmptyState";
import routinesApi from "@/lib/api/routinesApi";
import workoutsApi from "@/lib/api/workoutsApi";
import {requestWorkoutCheckIn} from "@/lib/util/beacon";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

// 회원앱 루틴 확인의 트레이너 작성 루틴 목록 (GET /api/routines). 지금 센터에서 나에게 작성된 저장한 루틴이고, 작성한 트레이너는 가리지 않는다
// 루틴 시작은 POST /api/workouts 로 운동을 시작하고, 돌려받은 운동 id 를 주소에 실어 루틴 진행(/routine/workout?workout_id=)에 간다
// 같은 날 끝내지 않은 같은 루틴 운동이 있으면 서버가 그 운동을 돌려줘서 이어서 한다. 운동이 없는 루틴은 서버가 막고 그 문구를 알림으로 띄운다
// 다른 루틴을 시작하면 서버가 오늘 진행 중인 운동을 끝내고 새 운동을 만든다 (사용자 지시 11-24, 정해야할것 09-G). 홈 [운동 시작] 으로 루틴 없이 시작한 운동이 진행 중이면 그 운동에 루틴을 붙여 돌려준다
const startLabel = '루틴 시작';

export default function UserRoutineList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['routines'],
        queryFn: ({pageParam}) => routinesApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) return <RoutineListSkeleton startLabel={startLabel}/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (getTotal(data) === 0) {
        return <UserEmptyState className="mt-[150px]" title="아직 받은 루틴이 없어요" description={'담당 트레이너가 루틴을 보내면\n이곳에서 운동을 시작할 수 있어요.'} actionLabel="트레이너에게 문의" href="/messages"/>;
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
        // 시작한 운동은 어느 목록에도 나오지 않는다. 루틴 진행이 주소의 운동 id 로 진행 상황을 받는다
        // 홈 운동 카드가 새 운동으로 바뀌고 서버가 끝낸 하던 운동의 진행 상황도 바뀌어서, 오늘 운동과 운동 진행 상황(['workouts', ...])을 모두 비운다
        // 홈 [운동 시작] 과 같이 센터 비콘이 잡히면 출석도 남기게 요청해두고(AppBeaconCheckIn), 서버가 30분 안에 퇴장한 출석을 이어갔을 수 있어 체크인 출석도 다시 받는다 (사용자 결정 12-15)
        onSuccess: (res) => {
            requestWorkoutCheckIn();
            queryClient.resetQueries({queryKey: ['workouts']});
            queryClient.invalidateQueries({queryKey: ['check-ins']});
            router.push(`/routine/workout?workout_id=${res.data.data.id}`);
        },
    });

    // 시작한 뒤 화면이 바뀌기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다
    const isStarting = startMutation.isPending || startMutation.isSuccess;

    return (
        <SelectableRoutineList data={data} renderAction={routine => (
            <button type="button" onClick={() => startMutation.mutate(routine.id)} disabled={isStarting} className={`cursor-pointer disabled:cursor-default ${routineStartButtonClassName}`}>
                {startLabel}
            </button>
        )}/>
    );
}
