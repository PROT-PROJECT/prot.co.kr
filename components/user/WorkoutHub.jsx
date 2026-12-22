'use client';

import {useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {bottomButtonBarClassName} from "@/components/app/commonClassNames";
import WorkoutPauseButton from "@/components/user/WorkoutPauseButton";
import WorkoutTimerShade from "@/components/user/WorkoutTimerShade";
import {
    inverseTextClassName,
    labelClassName,
    outlinedCardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    titleSmallClassName,
    workoutMainClassName,
    workoutPrimaryButtonClassName,
} from "@/components/user/WorkoutScreenParts";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import useMe from "@/hooks/useMe";
import useTodayWorkoutQuery from "@/hooks/useTodayWorkoutQuery";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import routinesApi from "@/lib/api/routinesApi";
import {formatClockTime, formatMeridiemTime} from "@/lib/util/utils";
import {FormatWorkoutStatus, WorkoutStatus} from "@/enums/statuses";

/*
 * 회원앱 나의 운동 본문. Figma 수정본 운동 · 진행 중(860:17069), 다크(860:17192)
 * 값은 오늘 운동(GET /api/workouts/today, 홈 운동 카드와 같은 캐시)의 진행 중 운동이다. 진행 중 운동이 없으면(끝냈거나 시작 전) 홈으로 보낸다 (기록을 바꿔 이동)
 *   받아 둔 값이 진행 중이 아니면 이 화면에서 새로 받은 값으로 다시 확인한 뒤 보낸다. 다른 기기에서 시작했거나 받아 둔 값이 오래된 경우 잘못 보내지 않게 한다
 * 센터명은 내 정보의 지금 센터, 나의 루틴은 나에게 작성된 최근 루틴 한 건(GET /api/routines, per_page 1)이고 누르면 Figma 대로 루틴확인(1:6946, /routine)으로 간다
 *   작성된 루틴이 없으면 루틴확인과 같은 안내 한 줄을 둔다
 * [운동 종료] 는 운동 기록(860:17030, /workout/record)으로 간다. 운동은 그 화면에서 저장할 때 끝난다
 * Figma 에 없는 것: [운동 종료] 왼쪽에 루틴 진행과 같은 [일시정지] 를 두어 운동 시간을 멈추고 이어 센다 (고객 요청 12-11, WorkoutPauseButton)
 *   홈 운동 카드, 루틴 진행의 [일시정지] 와 같은 운동 상태다. 응답으로 오늘 운동 캐시의 멈춘 시각과 운동 시간을 바꿔 넣어 다시 받지 않고 바로 바뀐다 (useWorkoutPauseMutation)
 *   멈춘 동안은 제목을 '일시정지' 로 쓰고 시간을 흐리게 두며, 버튼은 재생 아이콘과 '계속하기' 로 바뀐다
 */

// 루틴 카드에 그릴 최근 루틴 한 건
const latestRoutineParams = {per_page: 1};

const displayClassName = 'text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)]';

export default function WorkoutHub() {
    const router = useRouter();
    const {data, isError, dataUpdatedAt, isFetchedAfterMount} = useTodayWorkoutQuery();
    const isInProgress = data !== undefined && data.status === WorkoutStatus.IN_PROGRESS;
    // 진행 중 운동이 없다는 것을 이 화면에서 새로 받은 값으로 확인했는지 (staleTime 0 이라 들어올 때마다 다시 받는다)
    const isConfirmedNotInProgress = isFetchedAfterMount && data !== undefined && !isInProgress;

    // 진행 중 운동이 없으면 홈으로 간다. 뒤로가기로 이 화면에 돌아와도 다시 홈으로 간다
    useEffect(() => {
        if (isConfirmedNotInProgress) router.replace('/home');
    }, [isConfirmedNotInProgress, router]);

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 머리줄의 뒤로가기로 나갈 수 있다
    if (isError) return null;

    if (!isInProgress) return <WorkoutHubSkeleton/>;

    return <InProgressWorkoutHub workout={data.workout} measuredAt={dataUpdatedAt}/>;
}

// workout: 오늘 운동 API 의 진행 중 운동, measuredAt: 받은 시각(밀리초)
function InProgressWorkoutHub({workout, measuredAt}) {
    const me = useMe();
    const isPaused = workout.paused_at !== null;
    const pauseMutation = useWorkoutPauseMutation(workout.id);

    return (
        <>
            <main className={workoutMainClassName}>
                {/* 센터명은 API 값이라 길면 말줄임한다 */}
                <p className={`mt-[40px] truncate font-bold ${labelClassName} ${secondaryTextClassName}`}>{me.center.name}</p>
                <h2 className={`mt-[9px] font-bold whitespace-nowrap ${displayClassName} ${primaryTextClassName}`}>{isPaused ? '일시정지' : FormatWorkoutStatus[WorkoutStatus.IN_PROGRESS]}</h2>
                <ElapsedTimeCard workout={workout} measuredAt={measuredAt}/>

                <h3 className={`mt-[43px] font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>나의 루틴</h3>
                <LatestRoutineCard/>
            </main>

            <div className={bottomButtonBarClassName}>
                {/* 높이는 옆 [운동 종료] (PROT / Button, 52px) 에 맞춘다 */}
                <WorkoutPauseButton isDisabled={pauseMutation.isPending} isPaused={isPaused} onClick={() => pauseMutation.mutate(isPaused)} className="h-[52px]"/>
                <Link href={`/workout/record?workout_id=${workout.id}`} className={workoutPrimaryButtonClassName}>운동 종료</Link>
            </div>
        </>
    );
}

// PROT / 운동 중 타이머 (988:21566). 경과 시간은 HH:MM:SS 를 고정폭 숫자로 가운데에 둔다. 음영은 운동 중에만 움직인다 (Figma 컴포넌트 설명)
// 다크 시안도 같은 브랜드색 카드다
function ElapsedTimeCard({workout, measuredAt}) {
    const isPaused = workout.paused_at !== null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, !isPaused);

    return (
        <section className="relative mt-[42px] flex h-[168px] flex-col items-center justify-center gap-[8px] overflow-hidden rounded-[24px] bg-[var(--prot-color-brand-primary)] px-[24px] py-[16px]">
            <WorkoutTimerShade isMoving={!isPaused}/>
            <Img className="pointer-events-none absolute right-[13px] bottom-[6px]" src="/images/user-workout/symbol_timer.svg" width={56} height={51} alt=""/>
            <p className={`relative font-bold whitespace-nowrap ${labelClassName} ${inverseTextClassName}`}>경과 시간</p>
            <p role="timer" className={`relative font-bold tabular-nums whitespace-nowrap text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] ${inverseTextClassName} ${isPaused ? 'opacity-60' : ''}`}>
                {formatClockTime(elapsedSeconds)}
            </p>
            <p className={`relative font-medium whitespace-nowrap ${labelClassName} ${inverseTextClassName}`}>{formatMeridiemTime(workout.started_at)} 시작</p>
        </section>
    );
}

// 나의 루틴 카드 (Figma 루틴 열기 860:17078). 운동 수와 목표 시간(target_minutes, 없으면 빼고)을 '운동 6개, 45분' 으로 쓴다 (Figma 의 가운뎃점은 쉼표, 연동-6)
function LatestRoutineCard() {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['routines', latestRoutineParams],
        queryFn: () => routinesApi.index(latestRoutineParams).then(res => res.data),
    });

    if (isLoading) return <Skeleton className="mt-[14px] h-[84px] w-full rounded-[16px]"/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    if (data.meta.total === 0) return <EmptyNotice className="mt-[14px]">아직 트레이너가 작성한 루틴이 없어요</EmptyNotice>;

    const routine = data.data[0];
    const summary = routine.target_minutes === null ? `운동 ${routine.routine_exercises_count}개` : `운동 ${routine.routine_exercises_count}개, ${routine.target_minutes}분`;

    return (
        // 테두리가 있어서 Figma 좌표(왼쪽 17px, 위 14px)에서 테두리 1px 을 뺀다. 루틴 이름은 API 값이라 길면 말줄임하고 › 와 겹치지 않게 오른쪽을 비운다
        <Link href="/routine" className={`relative mt-[14px] block h-[84px] cursor-pointer rounded-[16px] pt-[13px] pr-[48px] pl-[16px] ${outlinedCardClassName}`}>
            <span className={`block truncate font-bold ${titleSmallClassName} ${primaryTextClassName}`}>{routine.title}</span>
            <span className={`mt-[6px] block truncate font-normal ${labelClassName} ${secondaryTextClassName}`}>{summary}</span>
            <span aria-hidden="true" className={`absolute top-[22px] right-[24px] font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${secondaryTextClassName}`}>›</span>
        </Link>
    );
}

// 받는 동안 자리. 센터명, 제목, 타이머 카드, 나의 루틴 제목과 카드를 같은 자리와 크기로 그린다
function WorkoutHubSkeleton() {
    return (
        <main aria-busy="true" className={workoutMainClassName}>
            <Skeleton className="mt-[43px] h-[14px] w-[110px] rounded-[4px]"/>
            <Skeleton className="mt-[16px] h-[32px] w-[96px] rounded-[6px]"/>
            <Skeleton className="mt-[46px] h-[168px] w-full rounded-[24px]"/>
            <Skeleton className="mt-[46px] h-[20px] w-[72px] rounded-[4px]"/>
            <Skeleton className="mt-[17px] h-[84px] w-full rounded-[16px]"/>
        </main>
    );
}
