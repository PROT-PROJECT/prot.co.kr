'use client';

import Link from "next/link";
import useTodayWorkoutQuery from "@/hooks/useTodayWorkoutQuery";
import {formatTime} from "@/lib/util/utils";
import {getWorkoutRecordPath} from "@/lib/util/workout";

// 오늘 끝낸 운동이 여러 개면 시작 시각으로 골라 본다 (시안에 없는 줄, 사용자 지시)
export default function TodayWorkoutTabs({workoutId, className = ''}) {
    const {data} = useTodayWorkoutQuery();
    const workouts = data?.ended_workouts ?? [];

    if (workouts.length < 2 || !workouts.some(workout => String(workout.id) === String(workoutId))) return null;

    return (
        <nav aria-label="오늘 한 운동" className={`flex gap-[6px] overflow-x-auto ${className}`}>
            {workouts.map((workout, index) => {
                const isSelected = String(workout.id) === String(workoutId);

                return (
                    <Link key={workout.id} href={getWorkoutRecordPath(workout)} replace aria-current={isSelected ? 'page' : undefined} className={`flex-none rounded-[100px] px-[12px] py-[6px] font-bold whitespace-nowrap tabular-nums text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${isSelected ? 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)]' : 'border border-[#e8e8e8] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:text-[color:var(--prot-dark-text-primary)]'}`}>
                        {`${index + 1}번째 ${formatTime(workout.started_at)}`}
                    </Link>
                );
            })}
        </nav>
    );
}
