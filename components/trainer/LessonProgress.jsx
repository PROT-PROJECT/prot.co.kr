'use client';

import {useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import Toast, {useToast} from "@/components/app/Toast";
import {bottomFadeClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {WorkoutSetInputCard, WorkoutSetInputSkeleton} from "@/components/app/WorkoutSetInput";
import WorkoutSetProgress, {WorkoutSetProgressSkeleton} from "@/components/app/WorkoutSetProgress";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import LessonEndBar from "@/components/trainer/LessonEndBar";
import LessonMemoInput from "@/components/trainer/LessonMemoInput";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import {LessonStatus} from "@/enums/statuses";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {findPreviousSet} from "@/lib/util/utils";

/*
 * 트레이너앱 수업 진행 중 본문. Figma 수업일지 · 수업 진행 중(1:11577), 다크(31:27935)
 * 화면 값: GET /api/trainer/lessons/{id} (설계 08 화면별 API 58, useTrainerLessonQuery)
 *   지금 운동은 지금 세트(journal.current_routine_set_id)가 든 수업 루틴 운동이고, 번호는 루틴 안 운동 순서(order)다
 *   세트 카드의 끝냄, 진행 중, 남음은 일지에 기록한 세트(journal.exercises[].sets 의 routine_set_id)와 지금 세트로 정한다
 *   카드 값은 끝낸 세트는 기록한 값, 나머지는 루틴 세트의 목표값이다 (설계 08 프론트 연동 3, 정해야할것 트레이너연동-18)
 *   입력 카드의 무게, 횟수는 지금 세트의 목표값에서 시작한다 (회원앱 루틴 진행과 같은 부품)
 *   입력 카드 아래 직전 세트(Figma 수정본 986:19455)는 지금 운동에서 앞 순서 세트 가운데 기록한 마지막 세트의 무게와 횟수다
 * 세트 완료: POST /api/trainer/lessons/{id}/sets (routine_set_id, weight, reps). 응답(바뀐 수업)을 그대로 캐시에 넣어 다음 세트로 넘어간다
 *   세트 완료 버튼은 Figma 에 없어 입력 카드 아래에 [세트 완료] 를 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-18)
 *   남은 세트가 없으면(모두 마침, 관리자가 진행 중으로 바꾼 일지 없는 수업) 입력 카드 대신 안내 한 줄을 두고, 수업종료는 그대로 누를 수 있다
 * 일시정지: POST /api/trainer/lessons/{id}/pause, resume (정해야할것 확정된 것 08-D). 응답(바뀐 수업)을 그대로 캐시에 넣어 아래 고정 띠의 수업 시간이 멈추거나 이어 센다
 *   멈춘 동안 세트를 완료하면 서버가 다시 센다. 세트 완료와 일시정지 응답이 엇갈려 늦게 온 쪽이 캐시를 이전 상태로 덮지 않게 한쪽 요청 중에는 다른 쪽 버튼을 막는다
 * 수업 메모: PATCH /api/trainer/lessons/{id}/memo. 저장 버튼이 없어 입력칸을 벗어날 때와 수업종료 모달을 열기 전에 바뀐 메모만 저장한다 (설계 08 프론트 연동 4)
 *   같은 메모를 두 번 보내지 않고, 수업 종료는 보낸 메모 저장이 끝난 뒤에 한다 (종료된 수업에는 메모가 남지 않는다)
 * 진행 중이 아닌 수업(시작 전, 끝남, 취소)을 주소로 열면 안내 한 줄만 둔다
 * 닫기(X)는 이전 화면으로 돌아가고, 기록이 없으면 그 회원의 회원 상세로 간다
 */

// lessonId: 주소의 수업 id
// 창은 여기에 둔다. 다시 받아 보니 끝난 수업이거나 받기에 실패해 진행 화면이 내려가도 종료 결과, 확인 창이 남는다
export default function LessonProgress({lessonId}) {
    const {openDialog, dialogProps} = useTrainerDialog();
    const toast = useToast();

    return (
        <>
            <LessonProgressScreen lessonId={lessonId} openDialog={openDialog} isDialogOpen={dialogProps.isOpen} showToast={toast.show}/>
            <TrainerDialog {...dialogProps}/>
            {/* 메모 저장 실패. 수업 종료 창(z-50) 위에도 보이게 둔다 */}
            <Toast toast={toast} hasCheckIcon={false} className="z-[60] bottom-[calc(136px+env(safe-area-inset-bottom))]"/>
        </>
    );
}

function LessonProgressScreen({lessonId, openDialog, isDialogOpen, showToast}) {
    const {data: lesson, isError, dataUpdatedAt} = useTrainerLessonQuery(lessonId);

    // 남의 수업처럼 서버가 거절하면 그 문구가 알림으로 뜨고, 닫기로 나갈 수 있게 머리줄만 둔다
    if (isError) return <LessonHeader fallbackHref="/trainer/users"/>;
    if (lesson === undefined) return <LessonProgressSkeleton/>;

    if (lesson.status !== LessonStatus.IN_PROGRESS) {
        return (
            <>
                <LessonHeader fallbackHref={`/trainer/users/${lesson.center_user_id}`}/>
                {/* 진행 중이 아닌 수업을 연 화면은 Figma 에 없어 안내 한 줄로 그린다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-18) */}
                <EmptyNotice className="mt-[24px] px-[20px] text-center">진행 중인 수업이 아니에요</EmptyNotice>
            </>
        );
    }

    return <InProgressLesson lesson={lesson} lessonId={lessonId} measuredAt={dataUpdatedAt} openDialog={openDialog} isDialogOpen={isDialogOpen} showToast={showToast}/>;
}

// Figma 제목(수업 진행 중)은 화면 가운데보다 2.29px 오른쪽에 있어 다른 화면처럼 가운데에 둔다
function LessonHeader({fallbackHref, onBack = null}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
            <BackButton icon="close" fallbackHref={fallbackHref} onBack={onBack} className="mt-[1.67px]"/>
            <h1 className={`font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>수업 진행 중</h1>
        </header>
    );
}

// 일지에 기록한 세트 {루틴 세트 id: 기록한 무게, 횟수}
const getRecordedSets = (journal) => new Map(journal.exercises.flatMap(journalExercise => journalExercise.sets.map(journalSet => [journalSet.routine_set_id, journalSet])));

const getSetStatus = (routineSet, recordedSets, currentRoutineSetId) => {
    if (recordedSets.has(routineSet.id)) return 'done';
    if (routineSet.id === currentRoutineSetId) return 'current';
    return 'upcoming';
};

// measuredAt: 수업 상세를 받은 시각(밀리초, 아래 고정 띠의 수업 시간을 센다)
function InProgressLesson({lesson, lessonId, measuredAt, openDialog, isDialogOpen, showToast}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const {journal} = lesson;
    // Figma 11 수업 진행 중 / 나가기(1836:36949). 나가도 수업 시간은 서버가 계속 잰다
    const askLeave = () => openDialog({
        title: '홈으로 돌아갈까요?',
        description: '수업 시간은 계속 기록돼요.\n홈에서 ‘수업 계속’을 눌러 돌아올 수 있어요.',
        confirmLabel: '홈으로 이동',
        cancelLabel: '계속 기록하기',
        onConfirm: () => router.push('/trainer/home'),
    });
    // 관리자가 진행 중으로 바꾼 수업은 일지(루틴)가 없을 수 있다
    const currentRoutineSetId = journal === null ? null : journal.current_routine_set_id;
    // 지금 세트가 든 운동. 남은 세트가 없으면 없다
    const currentExercise = currentRoutineSetId === null ? undefined : journal.routine.routine_exercises.find(routineExercise => (
        routineExercise.routine_sets.some(routineSet => routineSet.id === currentRoutineSetId)
    ));

    const [memo, setMemo] = useState(lesson.memo ?? '');
    // 보낸 메모. 보내는 순간 바꿔 두어 같은 메모를 두 번 보내지 않고, 실패하면 되돌린다
    const savedMemoRef = useRef(lesson.memo ?? '');
    // 마지막으로 보낸 메모 저장. 수업 종료가 이 저장이 끝나기를 기다린다
    const pendingMemoSaveRef = useRef(Promise.resolve());
    // 응답으로 캐시를 바꾸지 않는다 (세트 완료와 같이 나간 메모 응답이 늦게 오면 이전 세트로 되돌아간다). 메모는 입력칸 값이 기준이다
    const saveMemo = () => {
        if (memo !== savedMemoRef.current) {
            const previousMemo = savedMemoRef.current;
            savedMemoRef.current = memo;
            pendingMemoSaveRef.current = trainerLessonsApi.memo(lessonId, {memo}, {skipErrorPage: true}).catch((error) => {
                savedMemoRef.current = previousMemo;
                // 4xx 는 서버 문구가 알림으로 뜬다
                if (!(error.response?.status < 500)) showToast('메모를 저장하지 못했어요');
            });
        }

        return pendingMemoSaveRef.current;
    };

    const completeSetMutation = useMutation({
        mutationFn: (params) => trainerLessonsApi.storeSet(lessonId, params),
        // 응답은 바뀐 수업 전체라 다시 받지 않고 캐시에 넣는다. 지금 세트가 바뀌어 입력 카드가 다음 세트 목표값으로 다시 시작한다
        onSuccess: (response) => queryClient.setQueryData(trainerLessonQueryKey(lessonId), response.data.data),
    });

    // mutate(지금 멈췄는지). 응답은 바뀐 수업 전체라 캐시에 넣는다. 목록, 홈, 회원 상세의 수업도 멈춘 시각이 바뀌어 다음에 열 때 다시 받게 무효화한다
    // 화면에 들어오며 다시 받는 중이면 먼저 멈춰서, 늦게 온 그 응답이 일시정지 응답을 덮지 않게 한다
    // 거절되면(다른 기기에서 이미 멈춤, 응답을 못 받았지만 서버는 바뀜) 서버 문구는 axios 가 알림으로 띄우고, 수업을 다시 받아 버튼과 수업 시간을 서버 상태로 맞춘다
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
        // 하단 띠(122px)는 화면 아래에 고정된다. Figma 는 수업 메모 카드 아래로 프레임 끝까지 268px 이 비어 있지만,
        // 회원앱 로그인과 같은 기준으로 빈 공간 대신 고정 띠 자리와 24px 만 비운다 (퍼블리싱 결정 트레이너앱.md)
        <div className="pb-[146px]">
            <LessonHeader fallbackHref={`/trainer/users/${lesson.center_user_id}`} onBack={askLeave}/>

            <main className="px-[20px]">
                {currentExercise === undefined ? (
                    // 남은 세트가 없는 수업은 Figma 에 없어 안내 한 줄을 두고 수업종료로 끝낸다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-18)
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
                onTogglePause={(isPaused, options) => pauseMutation.mutate(isPaused, options)}
                isPauseDisabled={isRequestingLessonChange}
                openDialog={openDialog}
                isDialogOpen={isDialogOpen}
            />
        </div>
    );
}

// 지금 운동의 제목, 세트 카드 줄, 지금 세트 입력 카드와 세트 완료. 지금 세트가 바뀌면 key 로 다시 그려져 입력값이 새 목표값에서 시작한다
function CurrentSetFields({currentExercise, currentRoutineSetId, recordedSets, onCompleteSet, isCompletingSet}) {
    const currentRoutineSet = currentExercise.routine_sets.find(routineSet => routineSet.id === currentRoutineSetId);
    const [weight, setWeight] = useState(currentRoutineSet.weight);
    const [reps, setReps] = useState(currentRoutineSet.reps);
    // 끝낸 세트는 기록한 값, 나머지는 목표값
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
            {/* 운동 이름은 API 값이라 길면 말줄임한다 */}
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

// 받는 동안의 자리. 고정 문구(제목, 무게, 횟수, 직전 세트, 수업 메모, 수업종료)는 그대로 두고 운동 이름, 세트 카드, 입력 칸, 메모 칸, 아래 띠의 이름과 수업 시간을 막대로 그린다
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
            {/* 아래 고정 띠 (LessonEndBar 자리). 이름(16/24)과 회차, 수업 시간(20/28) 자리를 막대로 두고 버튼 자리를 같은 크기로 그린다 */}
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
