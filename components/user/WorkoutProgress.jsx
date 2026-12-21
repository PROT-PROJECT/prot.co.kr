'use client';

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import {fixedBottomClassName} from "@/components/app/commonClassNames";
import {WorkoutSetInputCard, WorkoutSetInputSkeleton} from "@/components/app/WorkoutSetInput";
import WorkoutSetProgress, {WorkoutSetProgressSkeleton} from "@/components/app/WorkoutSetProgress";
import {RestTimerButton, useRestTimer} from "@/components/user/RestTimer";
import Toast, {useToast} from "@/components/app/Toast";
import WorkoutPauseButton from "@/components/user/WorkoutPauseButton";
import WorkoutRecord from "@/components/user/WorkoutRecord";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import useWorkoutQuery, {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {findPreviousSet, formatClockTime, formatWorkoutWeight} from "@/lib/util/utils";
import {FormatBodyPart} from "@/enums/types";

const progressClassNames = {
    done: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    current: 'bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-surface-elevated)]',
    upcoming: 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]',
};

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const buttonLabelClassName = 'font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const exerciseProgressRowClassName = 'flex h-[5px] gap-[3px] px-[20px] mt-[16px]';

const exerciseProgressItemClassName = 'relative h-full flex-[1_0_0] rounded-[5px]';

const setProgressTitleClassName = `mt-[23px] pl-[4px] font-extrabold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

const bottomBarClassName = `${fixedBottomClassName} flex items-center gap-[8px] border-t-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[14px] pb-[calc(22px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`;

const completeTapGuardMs = 500;

const screenClassName = 'pb-[172.46px]';

const getCompletedRoutineSetIds = (workout) => new Set(workout.workout_sets.map(workoutSet => workoutSet.routine_set_id));

const findCurrentExercise = (workout) => workout.routine.routine_exercises.find(routineExercise => (
    routineExercise.routine_sets.some(routineSet => routineSet.id === workout.current_routine_set_id)
));

const getRecordedSetMessage = (setOrder, {weight, reps}) => `SET ${setOrder} 기록했어요 ${formatWorkoutWeight(weight)} ${reps}회`;

const hasRestTime = (restSeconds) => restSeconds !== null && restSeconds > 0;

const getExerciseStatus = (routineExercise, completedRoutineSetIds, currentExerciseId) => {
    if (routineExercise.id === currentExerciseId) return 'current';
    return routineExercise.routine_sets.every(routineSet => completedRoutineSetIds.has(routineSet.id)) ? 'done' : 'upcoming';
};

const getCompletedPercent = (routineExercise, completedRoutineSetIds) => {
    const completedSetCount = routineExercise.routine_sets.filter(routineSet => completedRoutineSetIds.has(routineSet.id)).length;
    return completedSetCount / routineExercise.routine_sets.length * 100;
};

const getSetStatus = (routineSet, completedRoutineSetIds, currentRoutineSetId) => {
    if (completedRoutineSetIds.has(routineSet.id)) return 'done';
    if (routineSet.id === currentRoutineSetId) return 'current';
    return 'upcoming';
};

const getFocusPoints = (comment) => {
    if (comment === null) return [];
    return comment.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
};

function WorkoutHeader({children, endHref}) {
    return (
        <header className="grid grid-cols-[78px_minmax(0,1fr)_78px] items-center gap-x-[12px] px-[20px] pt-[12px] pb-[12px]">
            <BackButton icon="close" fallbackHref="/routine"/>
            {children}
            {endHref !== undefined && (
                <Link href={endHref} className="relative flex h-[32px] items-center justify-center self-start rounded-[100px] px-[8px] font-bold whitespace-nowrap touch-target text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">운동 종료</Link>
            )}
        </header>
    );
}

function WorkoutTitle({title}) {
    return <h1 className={`truncate text-center font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{title}</h1>;
}

function WorkoutClock({workout, measuredAt}) {
    const isPaused = workout.paused_at !== null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, !isPaused);

    return (
        <p role="timer" className={`text-center font-semibold whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>
            <span className={isPaused ? 'font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]' : ''}>{isPaused ? '일시정지' : '운동'}</span>
            {' '}<span className="tabular-nums">{formatClockTime(elapsedSeconds)}</span>
        </p>
    );
}

function ExerciseProgress({workout, currentExercise}) {
    const completedRoutineSetIds = getCompletedRoutineSetIds(workout);
    const currentExerciseId = currentExercise === undefined ? null : currentExercise.id;

    return (
        <div className={exerciseProgressRowClassName}>
            {workout.routine.routine_exercises.map(routineExercise => {
                const status = getExerciseStatus(routineExercise, completedRoutineSetIds, currentExerciseId);

                return (
                    <span key={routineExercise.id} className={`${exerciseProgressItemClassName} ${progressClassNames[status]}`}>
                        {status === 'current' && <span className="absolute inset-y-0 left-0 rounded-[5px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${getCompletedPercent(routineExercise, completedRoutineSetIds)}%`}}/>}
                    </span>
                );
            })}
        </div>
    );
}

export default function WorkoutProgress({workoutId}) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const {data: workout, isLoading, isError, dataUpdatedAt} = useWorkoutQuery(workoutId);

    const restTimer = useRestTimer();
    const recordedSetToast = useToast();

    const [isLeaving, setIsLeaving] = useState(false);

    const completedWorkoutRef = useRef(null);

    useEffect(() => () => {
        if (completedWorkoutRef.current !== null) queryClient.setQueryData(workoutQueryKey(workoutId), completedWorkoutRef.current);
    }, [queryClient, workoutId]);

    const completeSetMutation = useMutation({
        mutationFn: ({params}) => workoutsApi.storeSet(workoutId, params),
        onSuccess: (res, {params, setOrder, restSeconds}) => {
            const nextWorkout = res.data.data;
            queryClient.resetQueries({queryKey: todayWorkoutQueryKey});

            if (nextWorkout.ended_at !== null) {
                queryClient.invalidateQueries({queryKey: ['check-ins']});
                completedWorkoutRef.current = nextWorkout;
                setIsLeaving(true);
                router.replace(`/workout/record?workout_id=${workoutId}`);
                return;
            }

            queryClient.setQueryData(workoutQueryKey(workoutId), nextWorkout);
            recordedSetToast.show(getRecordedSetMessage(setOrder, params));
            if (hasRestTime(restSeconds)) restTimer.start(restSeconds);
        },
    });

    const isCompletingSet = completeSetMutation.isPending || isLeaving;

    const pauseMutation = useWorkoutPauseMutation(workoutId, (nextWorkout) => {
        if (nextWorkout.paused_at !== null && restTimer.isResting && !restTimer.isPaused) restTimer.pause();
        if (nextWorkout.paused_at === null && restTimer.isPaused) restTimer.resume();
    });

    const isRoutineless = workout !== undefined && workout.routine === null;

    useEffect(() => {
        if (isRoutineless) router.replace('/workout');
    }, [isRoutineless, router]);

    if (isLoading || isRoutineless) return <WorkoutProgressSkeleton/>;

    if (isError) return <WorkoutHeader/>;

    if (workout.ended_at !== null) return <FinishedWorkout workout={workout}/>;

    const currentExercise = findCurrentExercise(workout);

    return (
        <>
            <InProgressWorkout
                key={workout.current_routine_set_id}
                workout={workout}
                currentExercise={currentExercise}
                measuredAt={dataUpdatedAt}
                restTimer={restTimer}
                onCompleteSet={(params, setOrder) => completeSetMutation.mutate({params, setOrder, restSeconds: currentExercise.rest_seconds})}
                isCompletingSet={isCompletingSet}
                onTogglePause={() => pauseMutation.mutate(workout.paused_at !== null)}
                isTogglingPause={pauseMutation.isPending}
            />
            <Toast toast={recordedSetToast} className="bottom-[calc(102.571px+env(safe-area-inset-bottom))]"/>
        </>
    );
}

function InProgressWorkout({workout, currentExercise, measuredAt, restTimer, onCompleteSet, isCompletingSet, onTogglePause, isTogglingPause}) {
    const completedRoutineSetIds = getCompletedRoutineSetIds(workout);
    const currentRoutineSet = currentExercise.routine_sets.find(routineSet => routineSet.id === workout.current_routine_set_id);
    const exercise = currentExercise.exercise;
    const focusPoints = getFocusPoints(currentExercise.comment);

    const [weight, setWeight] = useState(currentRoutineSet.weight);
    const [reps, setReps] = useState(currentRoutineSet.reps);

    const sets = currentExercise.routine_sets.map(routineSet => ({
        number: routineSet.order,
        status: getSetStatus(routineSet, completedRoutineSetIds, workout.current_routine_set_id),
        weight: routineSet.weight,
        reps: routineSet.reps,
    }));

    const completeLabel = hasRestTime(currentExercise.rest_seconds) ? `세트 완료 (휴식 ${currentExercise.rest_seconds}초)` : '세트 완료';

    const completeButtonShownAtRef = useRef(0);

    useEffect(() => {
        if (!restTimer.isResting) completeButtonShownAtRef.current = Date.now();
    }, [restTimer.isResting]);

    const completeSet = () => {
        if (Date.now() - completeButtonShownAtRef.current < completeTapGuardMs) return;
        onCompleteSet({routine_set_id: currentRoutineSet.id, weight, reps}, currentRoutineSet.order);
    };

    return (
        <div className={screenClassName}>
            <WorkoutHeader endHref={`/workout/record?workout_id=${workout.id}`}>
                <div className="min-w-0">
                    <WorkoutTitle title={workout.routine.title}/>
                    <WorkoutClock workout={workout} measuredAt={measuredAt}/>
                </div>
            </WorkoutHeader>

            <ExerciseProgress workout={workout} currentExercise={currentExercise}/>

            <main className="px-[20px]">
                <h2 className={`mt-[16.4px] font-extrabold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] ${primaryTextClassName}`}>{exercise.name}</h2>
                <div className="mt-[8px] flex items-center gap-[8px]">
                    <span className={`flex h-[24px] flex-none items-center justify-center rounded-[6px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`}>{FormatBodyPart[exercise.part]}</span>
                    {exercise.equipment !== null && <span className={`min-w-0 font-normal ${secondaryTextClassName} ${bodySmallClassName}`}>{exercise.equipment}</span>}
                </div>

                {focusPoints.length > 0 && (
                    <section className="mt-[4px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[15.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                        <h3 className="flex items-center gap-[var(--prot-shared-itemspacing-6,6px)] pb-[10px]">
                            <span className="size-[6px] flex-none rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                            <span className={`font-extrabold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`}>포커스 포인트</span>
                        </h3>
                        <ul>
                            {focusPoints.map((focusPoint, index) => (
                                <li key={index} className="flex items-start gap-[var(--prot-shared-itemspacing-9,9px)] border-b-[0.571px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[7px] pb-[7px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                                    <span className={`mt-[1px] flex size-[18px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-brand-primary-alpha-4)] font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`}>{index + 1}</span>
                                    <span className={`min-w-0 flex-[1_0_0] font-normal ${bodySmallClassName} ${primaryTextClassName}`}>{focusPoint}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <h3 className={setProgressTitleClassName}>세트 진행</h3>
                <WorkoutSetProgress sets={sets} className="mt-[4px]"/>

                <div className="mt-[13px]">
                    <WorkoutSetInputCard
                        setNumber={currentRoutineSet.order}
                        weight={weight}
                        reps={reps}
                        previousSet={findPreviousSet(currentExercise.routine_sets, currentRoutineSet, routineSet => workout.workout_sets.find(workoutSet => workoutSet.routine_set_id === routineSet.id))}
                        onWeightChange={setWeight}
                        onRepsChange={setReps}
                    />
                </div>
            </main>

            <div className={bottomBarClassName}>
                <WorkoutPauseButton isDisabled={isTogglingPause} isPaused={workout.paused_at !== null} onClick={onTogglePause} className="h-[48px]"/>
                {restTimer.isResting ? <RestTimerButton timer={restTimer}/> : (
                    <button
                        type="button"
                        onClick={completeSet}
                        disabled={isCompletingSet}
                        className="flex h-[48px] min-w-0 flex-[1_0_0] cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-8,8px)] rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[16px] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none"
                    >
                        <span className={`${buttonLabelClassName} text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-text-onAction)]`}>{completeLabel}</span>
                        <ThemeImg className="flex-none" src="/images/user-routine/icon_arrow_right.svg" darkSrc="/images/user-routine/icon_arrow_right_dark.svg" width={14} height={14} alt=""/>
                    </button>
                )}
            </div>
        </div>
    );
}

function FinishedWorkout({workout}) {
    return (
        <div>
            <WorkoutHeader>
                <WorkoutTitle title={workout.routine.title}/>
            </WorkoutHeader>

            <ExerciseProgress workout={workout} currentExercise={undefined}/>

            <main className="px-[20px] pb-[40px]">
                <WorkoutRecord workout={workout}/>
            </main>
        </div>
    );
}

const skeletonExerciseIds = [1, 2, 3, 4, 5, 6];

function WorkoutProgressSkeleton() {
    return (
        <div aria-busy="true" className={screenClassName}>
            <WorkoutHeader>
                <div className="flex flex-col items-center">
                    <div className="py-[4px]">
                        <Skeleton className="h-[16px] w-[120px] rounded-[4px]"/>
                    </div>
                    <div className="py-[3px]">
                        <Skeleton className="h-[12px] w-[72px] rounded-[4px]"/>
                    </div>
                </div>
            </WorkoutHeader>

            <div className={exerciseProgressRowClassName}>
                {skeletonExerciseIds.map(exerciseId => (
                    <Skeleton key={exerciseId} className={exerciseProgressItemClassName}/>
                ))}
            </div>

            <main className="px-[20px]">
                <div className="mt-[16.4px] py-[4px]">
                    <Skeleton className="h-[32px] w-[160px] rounded-[6px]"/>
                </div>
                <div className="mt-[8px] flex items-center gap-[8px]">
                    <Skeleton className="h-[24px] w-[38px] flex-none rounded-[6px]"/>
                    <div className="py-[3px]">
                        <Skeleton className="h-[14px] w-[100px] rounded-[4px]"/>
                    </div>
                </div>

                <h3 className={setProgressTitleClassName}>세트 진행</h3>
                <WorkoutSetProgressSkeleton className="mt-[4px]"/>

                <div className="mt-[13px]">
                    <WorkoutSetInputSkeleton/>
                </div>
            </main>

            <div className={bottomBarClassName}>
                <WorkoutPauseButton isDisabled isPaused={false} className="h-[48px]"/>
                <Skeleton className="h-[48px] min-w-0 flex-[1_0_0] rounded-[100px]"/>
            </div>
        </div>
    );
}
