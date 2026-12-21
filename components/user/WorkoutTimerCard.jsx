'use client';

import Link from "next/link";
import Img from "@/components/Img";
import {inverseTextClassName} from "@/components/user/WorkoutScreenParts";
import WorkoutTimerShade from "@/components/user/WorkoutTimerShade";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import useWorkoutPauseMutation from "@/hooks/useWorkoutPauseMutation";
import {formatClockTime, formatTime} from "@/lib/util/utils";
import {FormatWorkoutStatus, WorkoutStatus} from "@/enums/statuses";

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const buttonTextClassName = 'font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export default function WorkoutTimerCard({workout, measuredAt, className}) {
    const isPaused = workout.paused_at !== null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, !isPaused);

    const pauseMutation = useWorkoutPauseMutation(workout.id);

    const cardHref = workout.routine_id === null ? '/workout' : `/routine/workout?workout_id=${workout.id}`;

    return (
        <section className={`relative overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] px-[18px] pt-[18px] pb-[18.41px] shadow-[0px_10px_24px_0px_rgba(239,27,39,0.1)] dark:shadow-none ${className}`}>
            <WorkoutTimerShade isMoving={!isPaused}/>
            <Link href={cardHref} aria-label="운동 이어서 하기" className="absolute inset-0 cursor-pointer"/>
            <Img className="pointer-events-none absolute top-[63px] right-[16px]" src="/images/user-workout/symbol_card.svg" width={54} height={49} alt=""/>

            <div className="pointer-events-none relative flex items-start justify-between gap-[12px]">
                <span className={`ml-[1.39px] flex h-[21px] flex-none items-center gap-[5px] rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[rgba(0,0,0,0.22)] px-[6px] py-[1.5px] font-extrabold whitespace-nowrap ${captionClassName} ${inverseTextClassName}`}>
                    <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-text-inverse)]"/>
                    {isPaused ? '일시정지' : FormatWorkoutStatus[WorkoutStatus.IN_PROGRESS]}
                </span>
                <span className={`mt-[0.66px] -mr-[4.8px] font-semibold whitespace-nowrap dark:opacity-85 ${captionClassName} ${inverseTextClassName}`}>시작 {formatTime(workout.started_at)}</span>
            </div>

            <p role="timer" className={`pointer-events-none relative mt-[25px] text-center font-bold tabular-nums whitespace-nowrap text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] ${inverseTextClassName} ${isPaused ? 'opacity-60' : ''}`}>
                {formatClockTime(elapsedSeconds)}
            </p>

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
                <Link
                    href={`/workout/record?workout_id=${workout.id}`}
                    className={`flex h-[40px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-surface-default)] px-[8px] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${buttonTextClassName}`}
                >
                    운동 종료
                </Link>
            </div>
        </section>
    );
}
