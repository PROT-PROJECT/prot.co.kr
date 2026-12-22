'use client';

import {useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import Img from "@/components/Img";
import {inverseTextClassName} from "@/components/user/WorkoutScreenParts";
import WorkoutTimerShade from "@/components/user/WorkoutTimerShade";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import {formatClockTime, formatTime} from "@/lib/util/utils";
import {FormatWorkoutStatus, WorkoutStatus} from "@/enums/statuses";

// 회원 홈 운동 카드의 운동 중 모습. Figma 수정본 운동 타이머 진행 중(1:6616), 다크(31:23268) 350x219 기준
// 값은 GET /api/workouts/today 의 workout 이다: 시작 시각(started_at), 운동 시간(elapsed_seconds, 멈춘 시간을 뺐다), 멈춘 시각(paused_at), 루틴(routine_id, 루틴 없이 시작했으면 null)
// 수정본은 진행 막대가 없어지고 시간이 가운데로 왔다. 다크 시안에는 예전 진행 막대와 오른쪽 위 원 장식이 남아 있어 밝은 시안 구조를 따르고 색만 다크 값을 쓴다 (퍼블리싱 결정.md)
// 카드 음영은 운동 중에만 좌우로 움직이고, 멈춘 동안과 동작 줄이기를 켠 기기에서는 서 있다 (Figma PROT / 운동 타이머 / 그라데이션 설명, WorkoutTimerShade)
// Figma 에 없는 것: 멈춘 모습은 뱃지를 '일시정지' 로, 시간을 흐리게, 왼쪽 버튼을 [계속하기] 로 바꾼다
// 카드를 누르면 루틴으로 한 운동은 루틴 진행, 루틴 없이 시작한 운동은 나의 운동(/workout)으로 간다 (버튼 둘은 빼고)
// [운동 종료] 는 Figma 대로 운동 기록(860:17030)으로 간다. 운동은 그 화면에서 운동 부위, 유형을 저장할 때 끝난다

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const buttonTextClassName = 'font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

// workout: 오늘 운동 API 의 workout, measuredAt: 그 값을 받은 시각(밀리초), className: 홈 안 자리 (위 간격)

const PAUSED_FOR_RECORD_KEY = 'workout_paused_for_record';

export default function WorkoutTimerCard({workout, measuredAt, className}) {
    const isPaused = workout.paused_at !== null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, !isPaused);

    // 일시정지, 다시 시작은 나의 운동, 루틴 진행과 같은 훅이다 (운동 진행 상황과 오늘 운동 캐시를 응답으로 바꾼다)
    const pauseMutation = useWorkoutPauseMutation(workout.id);
    const router = useRouter();

    // 운동 종료를 누르면 기록을 적는 동안 시간이 늘지 않게 일시정지하고, 저장하지 않고 돌아오면 다시 잰다
    useEffect(() => {
        if (sessionStorage.getItem(PAUSED_FOR_RECORD_KEY) !== String(workout.id)) return;
        sessionStorage.removeItem(PAUSED_FOR_RECORD_KEY);
        if (isPaused) pauseMutation.mutate(true);
    }, []);

    const finish = () => {
        const recordPath = `/workout/record?workout_id=${workout.id}`;
        if (isPaused) return router.push(recordPath);

        pauseMutation.mutate(false, {
            onSuccess: () => {
                sessionStorage.setItem(PAUSED_FOR_RECORD_KEY, String(workout.id));
                router.push(recordPath);
            },
        });
    };

    const cardHref = workout.routine_id === null ? '/workout' : `/routine/workout?workout_id=${workout.id}`;

    return (
        // PROT / Card (운동 타이머). 다크 시안도 브랜드색 카드에 음영을 깔고 그림자만 없다
        <section className={`relative overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] px-[18px] pt-[18px] pb-[18.41px] shadow-[0px_10px_24px_0px_rgba(239,27,39,0.1)] dark:shadow-none ${className}`}>
            <WorkoutTimerShade isMoving={!isPaused}/>
            {/* 카드를 누르면 하던 운동으로 간다. 글자와 그림은 누르기를 이 링크로 넘기고, 버튼 줄만 위에 둔다 */}
            <Link href={cardHref} aria-label="운동 이어서 하기" className="absolute inset-0 cursor-pointer"/>

            <div className="pointer-events-none relative flex items-start justify-between gap-[12px]">
                {/* Figma 뱃지는 카드 왼쪽에서 19.39px 에 있다. 멈춘 모습은 Figma 에 없어 글자만 '일시정지' 로 바꾼다 */}
                <span className={`ml-[1.39px] flex h-[21px] flex-none items-center gap-[5px] rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[rgba(0,0,0,0.22)] px-[6px] py-[1.5px] font-extrabold whitespace-nowrap ${captionClassName} ${inverseTextClassName}`}>
                    <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-text-inverse)]"/>
                    {isPaused ? '일시정지' : FormatWorkoutStatus[WorkoutStatus.IN_PROGRESS]}
                </span>
                {/* Figma '시작 19:24' 는 카드 오른쪽에서 13.2px, 위에서 18.66px 에 있다. 다크 시안은 85% 다 */}
                <span className={`mt-[0.66px] -mr-[4.8px] font-semibold whitespace-nowrap dark:opacity-85 ${captionClassName} ${inverseTextClassName}`}>시작 {formatTime(workout.started_at)}</span>
            </div>

            {/* 캐릭터는 시간 왼쪽에 두고 운동 중에만 움직인다. 숫자 폭을 같게 둬서 1초마다 글자가 흔들리지 않게 한다 */}
            <div className="pointer-events-none relative mt-[25px] flex items-center justify-center gap-[10px]">
                <Img className={`flex-none ${isPaused ? '' : 'animate-[workout-lift_1.2s_ease-in-out_infinite] motion-reduce:animate-none'}`} src="/images/user-workout/symbol_card.svg" width={54} height={49} alt=""/>
                <p role="timer" className={`font-bold tabular-nums whitespace-nowrap text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] ${inverseTextClassName} ${isPaused ? 'opacity-60' : ''}`}>
                    {formatClockTime(elapsedSeconds)}
                </p>
            </div>

            {/* Figma 두 버튼은 같은 폭(153px)이다. 안쪽 여백이 달라(16px, 8px) flex 로 나누면 폭이 달라져서 두 칸 격자로 나눈다 */}
            <div className="relative z-[1] mt-[48.59px] grid grid-cols-2 gap-[8px]">
                <button
                    type="button"
                    onClick={() => pauseMutation.mutate(isPaused)}
                    disabled={pauseMutation.isPending}
                    className="flex h-[40px] min-w-0 cursor-pointer items-center justify-center gap-[8.02px] rounded-[100px] bg-[rgba(0,0,0,0.08)] px-[16px] text-[color:var(--prot-color-surface-default)] disabled:cursor-default dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="flex-none">
                        {isPaused
                            ? <path d="M5.4 4.04V11.96L12.2 8L5.4 4.04Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                            : <><rect x="4" y="3.333" width="2.667" height="9.333" rx="0.667"/><rect x="9.333" y="3.333" width="2.667" height="9.333" rx="0.667"/></>}
                    </svg>
                    <span className={buttonTextClassName}>{isPaused ? '계속하기' : '일시정지'}</span>
                </button>
                <button
                    type="button"
                    onClick={finish}
                    disabled={pauseMutation.isPending}
                    className={`flex h-[40px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-surface-default)] px-[8px] text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${buttonTextClassName}`}
                >
                    운동 종료
                </button>
            </div>
        </section>
    );
}
