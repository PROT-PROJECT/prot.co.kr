'use client';

import {useEffect, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import useExitFlow from "@/hooks/useExitFlow";
import TodayWorkoutTabs from "@/components/user/TodayWorkoutTabs";
import {bottomButtonBarClassName} from "@/components/app/commonClassNames";
import {
    labelClassName,
    outlinedCardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    titleSmallClassName,
    workoutMainClassName,
    workoutPrimaryButtonClassName,
} from "@/components/user/WorkoutScreenParts";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import useWorkoutQuery, {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {CHECK_IN_PATH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {formatWorkoutDuration, getObjectParticle, isNetworkOrServerError} from "@/lib/util/utils";
import {FormatWorkoutType, FormatWorkoutTypeRange, WorkoutType} from "@/enums/types";

/*
 * 회원앱 운동 기록 본문. Figma 수정본 운동 기록 · 부위·유형 선택(860:17030), 다크(860:17153)
 * 기록을 적는 동안 시간이 늘지 않게 진행 중인 운동은 열 때 일시정지하고, 저장하지 않고 나가면 다시 잰다. 이미 멈춘 운동은 그대로 둔다
 * 값은 운동 진행 상황(GET /api/workouts/{id})의 운동 시간(elapsed_seconds, 멈춘 시간을 뺐다)과 저장한 부위, 유형(types)이다
 *   진행 중이면 이번 운동 시간이 1초씩 늘고, 저장한 적이 있으면 그 부위, 유형을 고른 채로 연다
 * 부위, 유형 행을 누르면 고르거나 풀고, [운동 기록 저장] 은 하나 이상 골랐을 때 POST /api/workouts/{id}/record 로 저장한다 (진행 중이면 서버가 운동을 끝낸다)
 *   하나도 고르지 않고 누르면 선택하라는 창을 띄운다 (1836:24534)
 *   저장하면 저장 완료 창(1836:24556)을 띄우고 고른 곳(홈, 체크인)으로 간다. 이 화면에 돌아오지 않게 기록을 바꿔(replace) 이동한다
 * 행이 고른 모습은 Figma 가 숨겨 둔 선택 표시(860:17041, 붉은 원에 ✓)만 바뀐다. 행 범위 안내의 가운뎃점은 쉼표로 쓴다 (연동-6)
 */

const workoutTypes = Object.values(WorkoutType);

const formatWorkoutMinutes = (totalSeconds) => `${Math.floor(totalSeconds / 60)}분 ${totalSeconds % 60}초`;

const headingClassName = 'text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]';

// workoutId: 주소의 운동 id
export default function WorkoutTypeRecord({workoutId}) {
    const {data: workout, isLoading, isError, dataUpdatedAt} = useWorkoutQuery(workoutId);

    // 실패 문구는 axiosInstance 가 알림으로 띄운다 (다른 회원의 운동 등). 머리줄의 뒤로가기로 나갈 수 있다
    if (isError) return null;

    if (isLoading) return <WorkoutTypeRecordSkeleton/>;

    // 오늘 운동을 골라 옮겨 다닐 때 고른 부위, 유형이 남지 않게 운동마다 새로 그린다
    return <WorkoutTypeForm key={workout.id} workout={workout} measuredAt={dataUpdatedAt}/>;
}

// workout: 운동 진행 상황, measuredAt: 그 값을 받은 시각(밀리초, 운동 시간)
function WorkoutTypeForm({workout, measuredAt}) {
    // 운동 진행 화면에서 [운동 종료] 로 왔으면 두 화면의 기록을 되감는다. 뒤로가기로 끝난 운동 화면에 돌아오지 않는다
    const exitFlow = useExitFlow(['/routine/workout', '/workout/record']);
    const queryClient = useQueryClient();
    const [selectedTypes, setSelectedTypes] = useState(workout.types ?? []);
    const router = useRouter();

    // 이미 끝나고 기록까지 남긴 운동은 보기만 한다. 저장 직후 화면이 바뀌지 않게 처음 값을 잡아 둔다
    const [isReadOnly] = useState(() => workout.ended_at !== null && (workout.types?.length ?? 0) > 0);
    const isRunning = workout.ended_at === null && workout.paused_at === null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, isRunning);

    const {mutateAsync: togglePause} = useWorkoutPauseMutation(workout.id);
    // 이 화면이 건 일시정지 요청. 저장하지 않고 나갈 때 이 요청이 성공한 뒤에 다시 잰다
    const pauseRequestRef = useRef(null);
    const isSavedRef = useRef(false);

    useEffect(() => {
        if (!isRunning) return;
        // 실패 문구는 axiosInstance 가 알림으로 띄운다
        pauseRequestRef.current = togglePause(false).then(() => true, () => false);

        return () => {
            pauseRequestRef.current.then(isPaused => {
                if (isPaused && !isSavedRef.current) togglePause(true).catch(() => {});
            });
        };
    }, []);

    // 저장하면 끝난 운동을 진행 상황 캐시에 넣고, 홈 운동 카드(운동 완료)와 체크인 최근 출석(운동 부위, 운동 시간, 운동을 끝낸 시각으로 서버가 남긴 퇴장)을 다시 받게 한다
    // 오늘 운동은 비워서(resetQueries) 홈에 돌아갔을 때 이전 '운동 중' 카드가 잠깐 보이지 않게 한다 (useTodayWorkoutQuery)
    const recordMutation = useMutation({
        // 연결 실패와 서버 오류는 오류 화면 대신 아래 창으로 알린다. 고른 값은 화면에 남는다
        mutationFn: () => workoutsApi.record(workout.id, {types: selectedTypes}, {skipErrorPage: true}),
        onSuccess: async (res) => {
            isSavedRef.current = true;
            queryClient.setQueryData(workoutQueryKey(workout.id), res.data.data);
            queryClient.resetQueries({queryKey: todayWorkoutQueryKey});
            queryClient.invalidateQueries({queryKey: ['check-ins']});

            const typeNames = selectedTypes.map(type => FormatWorkoutType[type]).join(' · ');
            const isGoingHome = await showConfirm({
                title: '오늘 운동을 기록했어요',
                description: `${typeNames}${getObjectParticle(typeNames)} ${formatWorkoutMinutes(elapsedSeconds)} 동안 운동했어요.\n체크인에서 지난 기록도 볼 수 있어요.`,
                cancelLabel: '홈으로', confirmLabel: '기록 보기',
            });
            // showConfirm 은 왼쪽 버튼이 false, 바깥을 눌러 닫으면 null
            exitFlow(isGoingHome === false ? '/home' : CHECK_IN_PATH);
        },
        onError: async (error) => {
            // 거절(403, 422)은 axiosInstance 가 알림으로 띄운다
            if (!isNetworkOrServerError(error)) return;

            const isRetrying = await showConfirm({
                title: '기록을 저장하지 못했어요',
                description: '입력한 내용은 이 화면에 남아 있어요.\n연결 상태를 확인하고 다시 시도해 주세요.',
                cancelLabel: '기록 확인', confirmLabel: '다시 저장',
            });
            if (isRetrying) recordMutation.mutate();
            else if (isRetrying === false) router.push(CHECK_IN_PATH);
        },
    });

    // 체크인으로 바뀌기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다
    const isSaving = recordMutation.isPending || recordMutation.isSuccess;

    const toggleType = (type) => {
        setSelectedTypes(types => (types.includes(type) ? types.filter(selectedType => selectedType !== type) : [...types, type]));
    };

    const save = () => {
        if (selectedTypes.length === 0) {
            showConfirm({title: '운동 부위를 선택해 주세요', description: '오늘 운동한 부위나 운동 유형을\n한 가지 이상 선택해야 저장할 수 있어요.', cancelLabel: null, confirmLabel: '선택하러 가기'});
            return;
        }

        recordMutation.mutate();
    };

    return (
        <>
            <main className={workoutMainClassName}>
                <TodayWorkoutTabs workoutId={workout.id} className="mt-[12px] -mb-[16px]"/>
                <h2 className={`mt-[32px] font-bold ${headingClassName} ${primaryTextClassName}`}>{isReadOnly ? '운동 기록' : '오늘 어떤 운동 하셨나요?'}</h2>
                <p className={`mt-[7px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{isReadOnly ? '저장한 운동 부위와 유형이에요.' : '오늘 운동한 부위나 운동 유형을 모두 선택해 주세요.'}</p>

                {/* 측정 시간. 홈 운동 카드와 같은 그라데이션 카드 (Figma 회원 · 운동 진행·휴식·기록, 운동 기록) */}
                <div className="relative mt-[25px] flex flex-col items-center overflow-hidden rounded-[16px] bg-[var(--prot-color-brand-primary)] bg-[url('/images/user-home/bg_workout_card.png')] bg-[length:100%_100%] py-[14px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:bg-[url('/images/user-home/bg_workout_card_dark.png')] dark:text-[color:var(--prot-dark-text-primary)]">
                    <Img className="pointer-events-none absolute right-[16px] bottom-[8px] opacity-60" src="/images/user-workout/symbol_card.svg" width={40} height={36} alt=""/>
                    <span className={`font-semibold whitespace-nowrap ${labelClassName}`}>오늘 운동한 시간</span>
                    <span role="timer" className={`mt-[4px] font-bold tabular-nums whitespace-nowrap text-[28px] leading-[34px]`}>{formatWorkoutDuration(elapsedSeconds)}</span>
                </div>

                <h3 className={`mt-[30px] font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>운동 부위·유형</h3>
                <ul className="mt-[17px] flex flex-col gap-[7px]">
                    {(isReadOnly ? selectedTypes : workoutTypes).map(type => (
                        <li key={type}>
                            <WorkoutTypeRow type={type} isSelected={selectedTypes.includes(type)} onToggle={isReadOnly ? undefined : () => toggleType(type)}/>
                        </li>
                    ))}
                </ul>
            </main>

            {!isReadOnly && (
                <div className={bottomButtonBarClassName}>
                    <button type="button" onClick={save} disabled={isSaving} className={workoutPrimaryButtonClassName}>운동 기록 저장</button>
                </div>
            )}
        </>
    );
}

// 부위, 유형 한 줄 (Figma 하체 860:17038). 테두리가 있어서 Figma 좌표(이름 왼쪽 15px, 선택 표시 오른쪽 23px)에서 테두리 1px 을 뺀다
// 이름과 범위 안내는 6px 띄워 이어 쓰고, 선택 표시(26px 원)는 오른쪽 끝에 둔다
function WorkoutTypeRow({type, isSelected, onToggle}) {
    return (
        <button type="button" aria-pressed={isSelected} onClick={onToggle} disabled={onToggle === undefined} className={`flex h-[50px] w-full enabled:cursor-pointer items-center gap-[6px] rounded-[12px] pr-[22px] pl-[14px] text-left ${outlinedCardClassName}`}>
            <span className={`flex-none font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{FormatWorkoutType[type]}</span>
            <span className={`min-w-0 flex-1 truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{FormatWorkoutTypeRange[type]}</span>
            {isSelected ? (
                <span aria-hidden="true" className="flex size-[26px] flex-none items-center justify-center rounded-[13px] bg-[var(--prot-color-brand-primary)] font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)]">✓</span>
            ) : (
                <span aria-hidden="true" className="size-[26px] flex-none rounded-[13px] border border-[#e8e8e8] dark:border-[var(--prot-dark-border-default)]"/>
            )}
        </button>
    );
}

// 받는 동안 자리. 제목, 설명, 측정 시간 카드, 부위, 유형 제목과 여섯 줄을 같은 자리와 크기로 그린다
function WorkoutTypeRecordSkeleton() {
    return (
        <main aria-busy="true" className={workoutMainClassName}>
            <Skeleton className="mt-[36px] h-[24px] w-[220px] rounded-[6px]"/>
            <Skeleton className="mt-[14px] h-[14px] w-[260px] rounded-[4px]"/>
            <Skeleton className="mt-[28px] h-[72px] w-full rounded-[16px]"/>
            <Skeleton className="mt-[33px] h-[20px] w-[110px] rounded-[4px]"/>
            <div className="mt-[20px] flex flex-col gap-[7px]">
                {workoutTypes.map(type => <Skeleton key={type} className="h-[50px] w-full rounded-[12px]"/>)}
            </div>
        </main>
    );
}
