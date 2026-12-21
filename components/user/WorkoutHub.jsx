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

const latestRoutineParams = {per_page: 1};

const displayClassName = 'text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)]';

export default function WorkoutHub() {
    const router = useRouter();
    const {data, isError, dataUpdatedAt, isFetchedAfterMount} = useTodayWorkoutQuery();
    const isInProgress = data !== undefined && data.status === WorkoutStatus.IN_PROGRESS;
    const isConfirmedNotInProgress = isFetchedAfterMount && data !== undefined && !isInProgress;

    useEffect(() => {
        if (isConfirmedNotInProgress) router.replace('/home');
    }, [isConfirmedNotInProgress, router]);

    if (isError) return null;

    if (!isInProgress) return <WorkoutHubSkeleton/>;

    return <InProgressWorkoutHub workout={data.workout} measuredAt={dataUpdatedAt}/>;
}

function InProgressWorkoutHub({workout, measuredAt}) {
    const me = useMe();
    const isPaused = workout.paused_at !== null;
    const pauseMutation = useWorkoutPauseMutation(workout.id);

    return (
        <>
            <main className={workoutMainClassName}>
                <p className={`mt-[40px] truncate font-bold ${labelClassName} ${secondaryTextClassName}`}>{me.center.name}</p>
                <h2 className={`mt-[9px] font-bold whitespace-nowrap ${displayClassName} ${primaryTextClassName}`}>{isPaused ? '일시정지' : FormatWorkoutStatus[WorkoutStatus.IN_PROGRESS]}</h2>
                <ElapsedTimeCard workout={workout} measuredAt={measuredAt}/>

                <h3 className={`mt-[43px] font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>나의 루틴</h3>
                <LatestRoutineCard/>
            </main>

            <div className={bottomButtonBarClassName}>
                <WorkoutPauseButton isDisabled={pauseMutation.isPending} isPaused={isPaused} onClick={() => pauseMutation.mutate(isPaused)} className="h-[52px]"/>
                <Link href={`/workout/record?workout_id=${workout.id}`} className={workoutPrimaryButtonClassName}>운동 종료</Link>
            </div>
        </>
    );
}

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

function LatestRoutineCard() {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['routines', latestRoutineParams],
        queryFn: () => routinesApi.index(latestRoutineParams).then(res => res.data),
    });

    if (isLoading) return <Skeleton className="mt-[14px] h-[84px] w-full rounded-[16px]"/>;

    if (isError) return null;

    if (data.meta.total === 0) return <EmptyNotice className="mt-[14px]">아직 트레이너가 작성한 루틴이 없어요</EmptyNotice>;

    const routine = data.data[0];
    const summary = routine.target_minutes === null ? `운동 ${routine.routine_exercises_count}개` : `운동 ${routine.routine_exercises_count}개, ${routine.target_minutes}분`;

    return (
        <Link href="/routine" className={`relative mt-[14px] block h-[84px] cursor-pointer rounded-[16px] pt-[13px] pr-[48px] pl-[16px] ${outlinedCardClassName}`}>
            <span className={`block truncate font-bold ${titleSmallClassName} ${primaryTextClassName}`}>{routine.title}</span>
            <span className={`mt-[6px] block truncate font-normal ${labelClassName} ${secondaryTextClassName}`}>{summary}</span>
            <span aria-hidden="true" className={`absolute top-[22px] right-[24px] font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${secondaryTextClassName}`}>›</span>
        </Link>
    );
}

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
