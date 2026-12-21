'use client';

import {useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {bottomFadeClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {WorkoutSetInputCard, WorkoutSetInputSkeleton} from "@/components/app/WorkoutSetInput";
import WorkoutSetProgress, {WorkoutSetProgressSkeleton} from "@/components/app/WorkoutSetProgress";
import LessonEndBar from "@/components/trainer/LessonEndBar";
import LessonMemoInput from "@/components/trainer/LessonMemoInput";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import {LessonStatus} from "@/enums/statuses";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {findPreviousSet} from "@/lib/util/utils";

export default function LessonProgress({lessonId}) {
    const {data: lesson, isError, dataUpdatedAt} = useTrainerLessonQuery(lessonId);

    if (isError) return <LessonHeader fallbackHref="/trainer/users"/>;
    if (lesson === undefined) return <LessonProgressSkeleton/>;

    if (lesson.status !== LessonStatus.IN_PROGRESS) {
        return (
            <>
                <LessonHeader fallbackHref={`/trainer/users/${lesson.center_user_id}`}/>
                <EmptyNotice className="mt-[24px] px-[20px] text-center">진행 중인 수업이 아니에요</EmptyNotice>
            </>
        );
    }

    return <InProgressLesson lesson={lesson} lessonId={lessonId} measuredAt={dataUpdatedAt}/>;
}

function LessonHeader({fallbackHref}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
            <BackButton icon="close" fallbackHref={fallbackHref} className="mt-[1.67px]"/>
            <h1 className={`font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>수업 진행 중</h1>
        </header>
    );
}

const getRecordedSets = (journal) => new Map(journal.exercises.flatMap(journalExercise => journalExercise.sets.map(journalSet => [journalSet.routine_set_id, journalSet])));

const getSetStatus = (routineSet, recordedSets, currentRoutineSetId) => {
    if (recordedSets.has(routineSet.id)) return 'done';
    if (routineSet.id === currentRoutineSetId) return 'current';
    return 'upcoming';
};

function InProgressLesson({lesson, lessonId, measuredAt}) {
    const queryClient = useQueryClient();
    const {journal} = lesson;
    const currentRoutineSetId = journal === null ? null : journal.current_routine_set_id;
    const currentExercise = currentRoutineSetId === null ? undefined : journal.routine.routine_exercises.find(routineExercise => (
        routineExercise.routine_sets.some(routineSet => routineSet.id === currentRoutineSetId)
    ));

    const [memo, setMemo] = useState(lesson.memo ?? '');
    const savedMemoRef = useRef(lesson.memo ?? '');
    const pendingMemoSaveRef = useRef(Promise.resolve());
    const saveMemo = () => {
        if (memo !== savedMemoRef.current) {
            const previousMemo = savedMemoRef.current;
            savedMemoRef.current = memo;
            pendingMemoSaveRef.current = trainerLessonsApi.memo(lessonId, {memo}).catch(() => {
                savedMemoRef.current = previousMemo;
            });
        }

        return pendingMemoSaveRef.current;
    };

    const completeSetMutation = useMutation({
        mutationFn: (params) => trainerLessonsApi.storeSet(lessonId, params),
        onSuccess: (response) => queryClient.setQueryData(trainerLessonQueryKey(lessonId), response.data.data),
    });

    const pauseMutation = useMutation({
        mutationFn: (isPaused) => (isPaused ? trainerLessonsApi.resume(lessonId) : trainerLessonsApi.pause(lessonId)),
        onMutate: () => queryClient.cancelQueries({queryKey: trainerLessonQueryKey(lessonId)}),
        onError: () => queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(lessonId)}),
        onSuccess: (response) => {
            queryClient.setQueryData(trainerLessonQueryKey(lessonId), response.data.data);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => String(query.queryKey[2]) !== String(lessonId)}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'home']}),
            ]);
        },
    });
    const isRequestingLessonChange = completeSetMutation.isPending || pauseMutation.isPending;

    return (
        <div className="pb-[146px]">
            <LessonHeader fallbackHref={`/trainer/users/${lesson.center_user_id}`}/>

            <main className="px-[20px]">
                {currentExercise === undefined ? (
                    <EmptyNotice className="mt-[21.67px]">남은 세트가 없어요. 수업을 종료해 주세요</EmptyNotice>
                ) : (
                    <CurrentSetFields
                        key={currentRoutineSetId}
                        currentExercise={currentExercise}
                        currentRoutineSetId={currentRoutineSetId}
                        recordedSets={getRecordedSets(journal)}
                        onCompleteSet={params => completeSetMutation.mutate(params)}
                        isCompletingSet={isRequestingLessonChange}
                    />
                )}

                <LessonMemoInput memo={memo} onChange={setMemo} onBlur={saveMemo} className="mt-[17.145px]"/>
            </main>

            <LessonEndBar
                lesson={lesson}
                measuredAt={measuredAt}
                onBeforeEnd={saveMemo}
                onTogglePause={() => pauseMutation.mutate(lesson.paused_at !== null)}
                isPauseDisabled={isRequestingLessonChange}
            />
        </div>
    );
}

function CurrentSetFields({currentExercise, currentRoutineSetId, recordedSets, onCompleteSet, isCompletingSet}) {
    const currentRoutineSet = currentExercise.routine_sets.find(routineSet => routineSet.id === currentRoutineSetId);
    const [weight, setWeight] = useState(currentRoutineSet.weight);
    const [reps, setReps] = useState(currentRoutineSet.reps);
    const sets = currentExercise.routine_sets.map(routineSet => {
        const recordedSet = recordedSets.get(routineSet.id);
        return {
            number: routineSet.order,
            status: getSetStatus(routineSet, recordedSets, currentRoutineSetId),
            weight: recordedSet === undefined ? routineSet.weight : recordedSet.weight,
            reps: recordedSet === undefined ? routineSet.reps : recordedSet.reps,
        };
    });

    return (
        <>
            <div className="mt-[21.67px] flex items-center gap-[8px]">
                <span className="flex size-[30px] flex-none items-center justify-center rounded-[30px] bg-[var(--prot-color-brand-primary)] px-[8px] py-[2px] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">{currentExercise.order}</span>
                <h2 className={`min-w-0 truncate font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{currentExercise.exercise.name}</h2>
            </div>

            <WorkoutSetProgress sets={sets} className="mt-[12px]"/>

            <div className="mt-[13px]">
                <WorkoutSetInputCard setNumber={currentRoutineSet.order} weight={weight} reps={reps} previousSet={findPreviousSet(currentExercise.routine_sets, currentRoutineSet, routineSet => recordedSets.get(routineSet.id))} onWeightChange={setWeight} onRepsChange={setReps}/>
            </div>

            <button type="button" disabled={isCompletingSet} onClick={() => onCompleteSet({routine_set_id: currentRoutineSetId, weight, reps})} className={`mt-[12px] h-[48px] w-full disabled:cursor-default ${primaryButtonClassName} ${labelClassName}`}>세트 완료</button>
        </>
    );
}

function LessonProgressSkeleton() {
    return (
        <div aria-busy="true" className="pb-[146px]">
            <LessonHeader fallbackHref="/trainer/users"/>
            <main className="px-[20px]">
                <div className="mt-[21.67px] flex items-center gap-[8px]">
                    <Skeleton className="size-[30px] rounded-[30px]"/>
                    <Skeleton className="h-[20px] w-[120px] rounded-[4px]"/>
                </div>
                <WorkoutSetProgressSkeleton className="mt-[12px]"/>
                <div className="mt-[13px]">
                    <WorkoutSetInputSkeleton/>
                </div>
                <Skeleton className="mt-[12px] h-[48px] rounded-[100px]"/>
                <p className={`mt-[17.145px] font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>수업 메모</p>
                <Skeleton className="mt-[10px] h-[124px] rounded-[15.412px]"/>
            </main>
            <div className={`h-[calc(122px+env(safe-area-inset-bottom))] px-[20px] pt-[12px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <div className="flex h-[28px] items-end justify-between gap-[12px] px-[8px]">
                    <Skeleton className="mb-[4px] h-[16px] w-[96px] rounded-[4px]"/>
                    <Skeleton className="mb-[4px] h-[20px] w-[64px] rounded-[4px]"/>
                </div>
                <div className="mt-[8px] flex items-start gap-[8.141px] pl-[0.14px]">
                    <Skeleton className="h-[58px] w-[143px] flex-none rounded-[100px]"/>
                    <Skeleton className="h-[52px] min-w-0 flex-1 rounded-[100px]"/>
                </div>
            </div>
        </div>
    );
}
