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
import TodayWorkoutTabs from "@/components/user/TodayWorkoutTabs";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import useWorkoutQuery, {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {showConfirm} from "@/lib/util/dialog";
import {findPreviousSet, formatClockTime, formatWorkoutWeight} from "@/lib/util/utils";
import {FormatBodyPart} from "@/enums/types";

// 회원앱 루틴 진행(운동 기록 화면). Figma 루틴 시작시_회원(1:7253), 다크(31:23128) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 화면 값은 GET /api/workouts/{id} 의 루틴(운동, 세트), 완료한 세트(workout_sets), 지금 세트(current_routine_set_id)다
// 지금 세트가 든 운동을 보여 주고, 운동 진행 막대와 세트 카드의 끝냄, 진행 중, 남음은 완료한 세트와 지금 세트로 정한다
// 이동: 닫기(X)는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 루틴확인_회원(1:6946, /routine) 으로 간다
// 세트 완료는 POST /api/workouts/{id}/sets 로 실제 수행한 무게와 횟수를 남긴다
// 남은 세트가 있으면 같은 화면에서 다음 세트를 보여 주고, 그 운동에 휴식 시간이 있으면 하단 버튼 줄에서 휴식 시간을 센다 (사용자 지시 11-23, 11-24. Figma 연결은 매 세트 마이피티(1:6119) 이동이었다, 정해야할것 연동-20)
// 세트를 남기면 'SET 3 기록했어요 80kg 8회' 알림을 잠깐 띄운다 (사용자 지시 11-24)
// 머리줄 제목 아래에 운동 시간(서버가 멈춘 시간을 빼고 잰 elapsed_seconds)을 보여 주고, [일시정지] 는 운동 시간과 휴식 시간을 함께 멈춘다 (사용자 지시 11-24, 정해야할것 09-G)
// 수정본 머리줄 오른쪽 [운동 종료](860:21110)는 Figma 대로 운동 기록(860:17030, /workout/record)으로 간다. 남은 세트는 기록 없이 그 화면에서 저장할 때 운동이 끝난다
// 마지막 세트를 마치면 서버가 운동을 끝낸다(ended_at). 그때는 운동 기록으로 가서 오늘 한 운동 부위, 유형을 남기게 하고, 끝난 운동으로 돌아오지 않게 기록을 바꿔(replace) 이동한다. 끝난 운동인지는 ended_at 으로 나눈다
//   Figma 수정 요청(852:17832)의 '운동 종료 때 오늘 한 운동을 묻고 체크인에 운동 시간과 운동 기록 남기기' 를 따른다. 예전에는 홈으로 갔다 (사용자 지시 11-24, 정해야할것 연동-20)
// 루틴 없이 시작한 운동(routine null, 홈 [운동 시작])을 이 주소로 열면 홈(/home)으로 보낸다
// Figma 머리줄 오른쪽 22px 아이콘(1:7260)은 투명(opacity 0)이라 넣지 않았다. 세트 진행 줄 오른쪽(1:7308)과 위치 줄 끝(1:7282, 1:7283)의 빈 칸도 그려지는 것이 없어 넣지 않았다

const progressClassNames = {
    done: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    current: 'bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-surface-elevated)]',
    upcoming: 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]',
};

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 세트 완료 버튼 글자 (Figma 수정본 PROT / Controls Complete 는 Label SemiBold 14px)
const buttonLabelClassName = 'font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const exerciseProgressRowClassName = 'flex h-[5px] gap-[3px] px-[20px] mt-[16px]';

const exerciseProgressItemClassName = 'relative h-full flex-[1_0_0] rounded-[5px]';

const setProgressTitleClassName = `mt-[23px] pl-[4px] font-extrabold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

// 하단 버튼 줄 (PROT / Controls, Pause, Complete). 위 테두리가 있어서 위 여백은 출력값(14.571)에서 테두리를 뺀 14px 이다
const bottomBarClassName = `${fixedBottomClassName} flex items-center gap-[8px] border-t-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[14px] pb-[calc(22px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// [세트 완료] 가 나타난 직후 누르기를 받지 않는 시간 (InProgressWorkout)
const completeTapGuardMs = 500;

// 하단 버튼 줄은 화면 아래에 고정된다. Figma 에서 입력 카드 아래로 여백 14px 과 프레임 끝까지 158.46px 이 남는다
const screenClassName = 'pb-[172.46px]';

// 이 운동에서 기록을 남긴 루틴 세트 id. 트레이너가 루틴을 고쳐 지운 세트의 기록은 routine_set_id 가 비어 있다
const getCompletedRoutineSetIds = (workout) => new Set(workout.workout_sets.map(workoutSet => workoutSet.routine_set_id));

// 지금 세트(current_routine_set_id)가 든 운동. 진행 중 운동은 남은 세트가 있다 (남은 세트가 없어지면 서버가 운동을 끝낸다)
const findCurrentExercise = (workout) => workout.routine.routine_exercises.find(routineExercise => (
    routineExercise.routine_sets.some(routineSet => routineSet.id === workout.current_routine_set_id)
));

// 세트를 남긴 뒤 띄울 알림 'SET 3 기록했어요 80kg 8회'. 무게 0 은 입력 카드처럼 맨몸으로 쓴다
const getRecordedSetMessage = (setOrder, {weight, reps}) => `SET ${setOrder} 기록했어요 ${formatWorkoutWeight(weight)} ${reps}회`;

// 쉬는 시간이 있는 운동인지. 트레이너가 휴식을 0초로 저장하면 비어 있을 때(null)처럼 휴식 문구 없이 그리고 휴식 시간도 세지 않는다 (API 는 0 을 받는다)
const hasRestTime = (restSeconds) => restSeconds !== null && restSeconds > 0;

const getExerciseStatus = (routineExercise, completedRoutineSetIds, currentExerciseId) => {
    if (routineExercise.id === currentExerciseId) return 'current';
    return routineExercise.routine_sets.every(routineSet => completedRoutineSetIds.has(routineSet.id)) ? 'done' : 'upcoming';
};

// 지금 운동 막대를 채울 비율(%). 그 운동에서 마친 세트 수 / 세트 수다 (Figma 는 4세트 중 2세트를 마친 상태를 55% 로 그렸다)
const getCompletedPercent = (routineExercise, completedRoutineSetIds) => {
    const completedSetCount = routineExercise.routine_sets.filter(routineSet => completedRoutineSetIds.has(routineSet.id)).length;
    return completedSetCount / routineExercise.routine_sets.length * 100;
};

const getSetStatus = (routineSet, completedRoutineSetIds, currentRoutineSetId) => {
    if (completedRoutineSetIds.has(routineSet.id)) return 'done';
    if (routineSet.id === currentRoutineSetId) return 'current';
    return 'upcoming';
};

// 포커스 포인트는 트레이너가 쓴 운동별 코멘트를 줄마다 나눈 것이다 (정해야할것 09-C). 빈 줄은 뺀다
const getFocusPoints = (comment) => {
    if (comment === null) return [];
    return comment.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
};

// 루틴 이름은 API 값이라 길면 말줄임한다. 길어도 가운데에 오고 양옆 버튼에 붙지 않게 양옆을 [운동 종료] 폭(78px)과 12px 간격으로 비운다
// children: 제목 자리 (로딩 중에는 회색 상자), endHref: [운동 종료] 가 갈 운동 기록 주소 (진행 중인 운동만, 없으면 버튼을 그리지 않는다)
// [운동 종료] 는 Figma 대로 바탕 없는 글자 버튼(78x32)이고 머리줄 위에 붙는다. 누르는 영역은 44px 로 넓힌다
function WorkoutHeader({children, endHref}) {
    const router = useRouter();

    // 남은 세트가 있는 채로 끝내는 것이라 한 번 묻는다
    const confirmEnd = async (event) => {
        event.preventDefault();
        const isConfirmed = await showConfirm({title: '운동을 마칠까요?', description: '아직 완료하지 않은 세트가 있어요.\n완료한 세트만 운동 기록에 반영해요.', cancelLabel: '계속 운동', confirmLabel: '운동 종료'});
        if (isConfirmed) router.push(endHref);
    };

    return (
        <header className="grid grid-cols-[78px_minmax(0,1fr)_78px] items-center gap-x-[12px] px-[20px] pt-[12px] pb-[12px]">
            <BackButton icon="close" fallbackHref="/routine"/>
            {children}
            {endHref !== undefined && (
                <Link href={endHref} onClick={confirmEnd} className="relative flex h-[32px] items-center justify-center self-start rounded-[100px] px-[8px] font-bold whitespace-nowrap touch-target text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">운동 종료</Link>
            )}
        </header>
    );
}

function WorkoutTitle({title}) {
    return <h1 className={`truncate text-center font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{title}</h1>;
}

// 제목 아래 운동 시간 '운동 00:24:12'. Figma 루틴 진행에는 운동 시간 자리가 없어 홈 운동 타이머 카드와 같은 시계 글자로 작게 둔다
// 멈춘 동안은 '일시정지' 를 빨간 글자로 쓰고 시간이 서 있다. 숫자 폭을 같게 둬서 1초마다 글자가 흔들리지 않게 한다
// workout: 운동 진행 상황, measuredAt: 그 값을 받은 시각(밀리초)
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

// 루틴 운동 진행 막대. 끝낸 운동, 지금 운동(그 운동에서 마친 세트만큼 채움), 남은 운동 순서다
// currentExercise: 지금 운동 (끝난 운동이면 undefined)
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

// workoutId: 주소의 운동 id (루틴확인의 루틴 시작이 돌려받은 값)
export default function WorkoutProgress({workoutId}) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const {data: workout, isLoading, isError, dataUpdatedAt} = useWorkoutQuery(workoutId);

    const restTimer = useRestTimer();
    const recordedSetToast = useToast();

    // 마지막 세트를 마쳐 운동 기록으로 떠나는 중인지. 화면이 바뀌기 전까지 [세트 완료] 를 다시 누르지 않게 막아 둔다
    const [isLeaving, setIsLeaving] = useState(false);

    // setOrder: 마친 세트 번호 (알림 문구), restSeconds: 마친 세트가 든 운동의 휴식 시간(초). 비어 있거나 0초면 휴식 없이 다음 세트를 보여 준다
    const completeSetMutation = useMutation({
        mutationFn: ({params}) => workoutsApi.storeSet(workoutId, params),
        onSuccess: (res, {params, setOrder, restSeconds}) => {
            // 세트 완료 응답은 바뀐 운동 전체(WorkoutResource)라 다시 받지 않는다
            const nextWorkout = res.data.data;
            // 마지막 세트면 서버가 운동을 끝내서 홈 운동 카드가 운동 완료로 바뀔 수 있다. 멈춘 운동이었으면 서버가 다시 센다. 오늘 운동을 비운다 (useTodayWorkoutQuery)
            queryClient.resetQueries({queryKey: todayWorkoutQueryKey});

            // 마지막 세트면 끝난 운동 화면으로 돌아오지 않게 기록을 바꿔(replace) 운동 기록으로 간다. 오늘 운동을 비워서 홈 카드가 '운동 완료' 를 다시 받는다
            // 서버가 운동을 끝낸 시각으로 그날 출석의 퇴장을 남겨서 체크인 출석도 다시 받는다 (사용자 결정 12-15)
            if (nextWorkout.ended_at !== null) {
                queryClient.invalidateQueries({queryKey: ['check-ins']});
                // 운동 기록 화면이 진행 중이던 옛 캐시로 시간을 다시 켜지 않게, 떠나기 전에 끝난 운동을 넣는다. 그사이 이 화면은 isLeaving 이라 뼈대만 그린다
                setIsLeaving(true);
                queryClient.setQueryData(workoutQueryKey(workoutId), nextWorkout);
                router.replace(`/workout/record?workout_id=${workoutId}`);
                return;
            }

            // 남은 세트가 있으면 같은 화면에서 다음 세트를 보여 주고, 그 운동에 휴식 시간이 있으면 휴식 시간을 센다 (사용자 지시 11-23, 정해야할것 연동-20)
            queryClient.setQueryData(workoutQueryKey(workoutId), nextWorkout);
            recordedSetToast.show(getRecordedSetMessage(setOrder, params));
            if (hasRestTime(restSeconds)) restTimer.start(restSeconds);
        },
    });

    const isCompletingSet = completeSetMutation.isPending || isLeaving;

    // 운동 일시정지, 다시 시작 (홈 운동 카드, 나의 운동과 같은 훅). 쉬는 중이면 휴식 시간도 같이 멈추고 이어 센다 (휴식은 기기 안에서만 센다)
    const pauseMutation = useWorkoutPauseMutation(workoutId, (nextWorkout) => {
        if (nextWorkout.paused_at !== null && restTimer.isResting && !restTimer.isPaused) restTimer.pause();
        if (nextWorkout.paused_at === null && restTimer.isPaused) restTimer.resume();
    });

    // 루틴 없이 시작한 운동은 이 화면에 그릴 루틴이 없어 홈으로 보낸다
    const isRoutineless = workout !== undefined && workout.routine === null;

    useEffect(() => {
        if (isRoutineless) router.replace('/home');
    }, [isRoutineless, router]);

    if (isLoading || isRoutineless || isLeaving) return <WorkoutProgressSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다 (다른 회원의 운동 기록 등). 닫기로 나갈 수 있게 머리줄만 그린다
    if (isError) return <WorkoutHeader/>;

    // 트레이너가 끝난 운동의 루틴에 세트를 더하면 지금 세트가 다시 생기지만, 서버는 끝난 운동에 세트를 받지 않아 끝난 화면으로 둔다
    if (workout.ended_at !== null) return <FinishedWorkout workout={workout}/>;

    const currentExercise = findCurrentExercise(workout);

    // 세트가 바뀌면 입력 카드의 무게와 횟수를 새 세트의 목표값에서 다시 시작한다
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
            {/* 하단 버튼 줄(위 테두리까지 84.571px) 위로 18px 띄운다 */}
            <Toast toast={recordedSetToast} className="bottom-[calc(102.571px+env(safe-area-inset-bottom))]"/>
        </>
    );
}

// 지금 세트가 있는 운동 화면
// currentExercise: 지금 세트가 든 루틴 운동, measuredAt: 운동 진행 상황을 받은 시각(운동 시간), restTimer: useRestTimer 결과
// onCompleteSet: 세트 완료 요청 값과 세트 번호를 받는다, isCompletingSet: 세트 완료를 누를 수 없는 동안, onTogglePause, isTogglingPause: 일시정지와 그 요청 중
function InProgressWorkout({workout, currentExercise, measuredAt, restTimer, onCompleteSet, isCompletingSet, onTogglePause, isTogglingPause}) {
    const completedRoutineSetIds = getCompletedRoutineSetIds(workout);
    const currentRoutineSet = currentExercise.routine_sets.find(routineSet => routineSet.id === workout.current_routine_set_id);
    const exercise = currentExercise.exercise;
    const focusPoints = getFocusPoints(currentExercise.comment);

    // 무게, 횟수는 이 세트의 목표값에서 시작한다 (퍼블리싱 결정 루틴 진행)
    const [weight, setWeight] = useState(currentRoutineSet.weight);
    const [reps, setReps] = useState(currentRoutineSet.reps);

    // 끝낸 세트는 기록한 값, 나머지는 트레이너가 작성한 목표값
    const sets = currentExercise.routine_sets.map(routineSet => {
        const recordedSet = workout.workout_sets.find(workoutSet => workoutSet.routine_set_id === routineSet.id);
        return {
            number: routineSet.order,
            status: getSetStatus(routineSet, completedRoutineSetIds, workout.current_routine_set_id),
            weight: (recordedSet ?? routineSet).weight,
            reps: (recordedSet ?? routineSet).reps,
        };
    });

    // 휴식 시간은 운동마다 트레이너가 정한다. 비어 있거나 0초면 휴식 문구 없이 그린다 (세트를 마쳐도 휴식 시간을 세지 않는다)
    // 루틴의 마지막 남은 세트를 마치면 운동 기록으로 넘어간다 (Figma 루틴 / 마지막 세트)
    const isLastSet = workout.routine.routine_exercises.flatMap(routineExercise => routineExercise.routine_sets).filter(routineSet => !completedRoutineSetIds.has(routineSet.id)).length === 1;
    const restLabel = hasRestTime(currentExercise.rest_seconds) ? `세트 완료 (휴식 ${currentExercise.rest_seconds}초)` : '세트 완료';
    const completeLabel = isLastSet ? '세트 완료 · 운동 기록' : restLabel;

    // [세트 완료] 가 나타난 시각. 나타난 직후(0.5초)의 누르기는 받지 않는다
    // 휴식 막대를 빠르게 두 번 누르거나 휴식이 끝나는 순간 막대를 누르면, 같은 자리에 나타난 [세트 완료] 가 눌려 하지 않은 세트가 기록되기 때문이다 (세트를 남긴 직후 다음 세트 화면도 같다)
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
                {/* Figma 는 제목 위에 13px 빈 칸과 3.4px 간격을 둔다 */}
                <h2 className={`mt-[16.4px] font-extrabold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] ${primaryTextClassName}`}>{exercise.name}</h2>
                <div className="mt-[8px] flex items-center gap-[8px]">
                    {/* 부위는 API 값이라 뱃지 폭을 고정하지 않는다. Figma 뱃지는 글자가 8px 안쪽에 있다 */}
                    <span className={`flex h-[24px] flex-none items-center justify-center rounded-[6px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`}>{FormatBodyPart[exercise.part]}</span>
                    {/* 기구가 없는 운동(맨몸 등)은 기구 줄을 그리지 않는다. Figma 의 기구 앞 가운뎃점은 뺀다 (사용자 지시 11-23) */}
                    {exercise.equipment !== null && <span className={`min-w-0 font-normal ${secondaryTextClassName} ${bodySmallClassName}`}>{exercise.equipment}</span>}
                </div>

                {/* 트레이너가 코멘트를 쓰지 않은 운동은 포커스 포인트 카드를 그리지 않는다 */}
                {focusPoints.length > 0 && (
                    // 포커스 포인트 (PROT / Card, Kind=Content 10). 테두리가 있어서 안쪽 여백은 변수 이름의 값(15.571)을 쓴다
                    <section className="mt-[4px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[15.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                        <h3 className="flex items-center gap-[var(--prot-shared-itemspacing-6,6px)] pb-[10px]">
                            <span className="size-[6px] flex-none rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                            <span className={`font-extrabold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`}>포커스 포인트</span>
                        </h3>
                        {/* 트레이너가 쓴 문구라 길면 줄을 바꾼다. 줄 사이 점선이 있어서 아래 여백은 변수 이름의 값(7)을 쓴다 */}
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
                    {/* 직전 세트(Figma 수정본 986:19455)는 지금 운동에서 앞 순서 세트 가운데 회원이 완료한 마지막 세트의 무게와 횟수다 */}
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
                {/* 쉬는 동안은 [세트 완료] 자리에서 휴식 시간을 세고, 다 세거나 건너뛰면 [세트 완료] 로 돌아온다 (기기 안에서만 센다, 정해야할것 09-G, 연동-20) */}
                {restTimer.isResting ? <RestTimerButton timer={restTimer}/> : (
                    // 세트를 남기고 같은 화면에서 다음 세트로 넘어간다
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

// 끝난 운동(ended_at 있음) 화면. 홈 운동 카드 '운동 완료' 의 [기록 보기] 로 오거나, 끝난 운동을 주소로 다시 열면 보인다
function FinishedWorkout({workout}) {
    return (
        <div>
            <WorkoutHeader>
                <WorkoutTitle title={workout.routine.title}/>
            </WorkoutHeader>

            <ExerciseProgress workout={workout} currentExercise={undefined}/>

            {/* 끝난 운동 시안이 없어 요약과 운동별 세트 기록을 보여 준다 (사용자 지시 11-24, 정해야할것 연동-21) */}
            <main className="px-[20px] pb-[40px]">
                <TodayWorkoutTabs workoutId={workout.id} className="mt-[14px]"/>
                <WorkoutRecord workout={workout}/>
            </main>
        </div>
    );
}

// 로딩 중 화면. 닫기, 고정 라벨(세트 진행, 무게, 횟수, 직전 세트), 일시정지 버튼(누를 수 없게 흐리게)은 그대로 그리고 데이터 자리만 회색 상자로 그린다
// 운동 수는 Figma 값(6개)으로 둔다. 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 준다
// 포커스 포인트 카드는 코멘트가 있는 운동에만 있어(시더 6개 운동 중 1개) 그리지 않는다. 그리면 코멘트 없는 운동에서 로딩 뒤 아래가 올라간다
const skeletonExerciseIds = [1, 2, 3, 4, 5, 6];

function WorkoutProgressSkeleton() {
    return (
        <div aria-busy="true" className={screenClassName}>
            {/* 제목 줄(16/24)과 운동 시간 줄(12/18) */}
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
