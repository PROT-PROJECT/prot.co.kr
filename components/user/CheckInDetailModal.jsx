'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {modalButtonClassName, modalPrimaryButtonClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {rewardAccentTextClassName, rewardPrimaryTextClassName, rewardSecondaryTextClassName} from "@/components/user/RewardScreenParts";
import {formatMonthDayOrFullDate, formatWorkoutWeight, getMonthDayWeekday} from "@/lib/util/utils";
import {FormatWorkoutType} from "@/enums/types";

// 서버는 최고 무게와 반복 합만 줘서 세트마다의 값처럼 쓰지 않는다. 무게나 횟수가 없는 운동(유산소)은 있는 것만 쓴다
const formatExercise = ({max_weight: weight, total_reps: reps, set_count: sets}) => [
    Number(weight) > 0 ? `최고 ${formatWorkoutWeight(Number(weight))}kg` : null,
    reps > 0 ? `총 ${reps}회` : null,
    `${sets}세트`,
].filter(part => part !== null).join(' · ');

// 출석 한 건의 운동 (Figma '최근 출석 / 루틴과 운동 상세' 1876:28119)
export default function CheckInDetailModal({checkIn, timeLabel, durationLabel, onClose}) {
    const titleId = useId();

    return (
        <CenterModal isOpen onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <div className="text-center">
                <p className={`text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>{`${formatMonthDayOrFullDate(checkIn.checked_in_on)} ${getMonthDayWeekday(checkIn.checked_in_on).weekday}요일`}</p>
                <h2 id={titleId} className={`mt-[6px] font-bold break-keep wrap-anywhere text-[18px] leading-[22px] ${rewardPrimaryTextClassName}`}>{checkIn.routine_title ?? '운동 기록'}</h2>
            </div>
            <div className="flex w-full items-center justify-between gap-[12px] rounded-[12px] bg-[#f7f7f7] px-[14px] py-[12px] dark:bg-[var(--prot-dark-surface-selected)]">
                <span className={`text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>{timeLabel}</span>
                {durationLabel !== null && <span className={`font-bold text-[16px] leading-[19px] ${rewardAccentTextClassName}`}>{durationLabel}</span>}
            </div>
            {checkIn.workout_types.length > 0 && (
                <div className="flex flex-wrap justify-center gap-[6px]">
                    {checkIn.workout_types.map(type => <span key={type} className={`rounded-[6px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[8px] py-[3px] font-bold text-[12px] leading-[14px] dark:bg-[var(--prot-dark-brand-tint)] ${rewardAccentTextClassName}`}>{FormatWorkoutType[type]}</span>)}
                </div>
            )}
            <div className="w-full">
                {checkIn.workouts.map(workout => (
                    <section key={workout.id}>
                        {checkIn.workouts.length > 1 && workout.routine_title && <h3 className={`mt-[10px] font-bold wrap-anywhere text-[14px] leading-[17px] ${rewardPrimaryTextClassName}`}>{workout.routine_title}</h3>}
                        <ul>
                            {workout.exercises.map((exercise, index) => (
                                <li key={index} className="flex items-center justify-between gap-[12px] border-b border-[#ededed] py-[11px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                                    <span className={`min-w-0 font-semibold wrap-anywhere text-[14px] leading-[17px] ${rewardPrimaryTextClassName}`}>{exercise.name}</span>
                                    <span className={`flex-none text-[12px] leading-[15px] ${rewardSecondaryTextClassName}`}>{formatExercise(exercise)}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
            <button type="button" onClick={onClose} className={`w-full flex-none ${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
        </CenterModal>
    );
}
