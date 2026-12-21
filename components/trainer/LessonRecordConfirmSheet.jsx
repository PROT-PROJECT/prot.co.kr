'use client';

import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import AppSelect from "@/components/app/AppSelect";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {
    bodySmallClassName,
    captionClassName,
    primaryTextClassName,
    recordDisabledButtonClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
    secondaryTextClassName,
    titleSmallClassName,
} from "@/components/trainer/LessonRecordParts";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatBookingTimeRange, formatMinutesOfDay, formatMonthDay, formatSameDayEndTime, formatTime} from "@/lib/util/utils";

const startTimes = Array.from({length: 24 * 12}, (_, index) => formatMinutesOfDay(index * 5));
const endTimes = Array.from({length: 24 * 12}, (_, index) => formatMinutesOfDay((index + 1) * 5));

const getTimeOptions = (times, time) => (times.includes(time) ? times : [...times, time].sort()).map(option => ({value: option, label: option}));

const timeBoxClassName = 'flex min-w-0 flex-1 flex-col gap-[3px] rounded-[12px] text-left border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[12px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

function TimeBox({label, value, times, onChange}) {
    return (
        <AppSelect title={`${label} 시간`} value={value} options={getTimeOptions(times, value)} onChange={onChange} className={timeBoxClassName}>
            <span className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`w-full font-bold ${titleSmallClassName} ${primaryTextClassName}`}>{value}</span>
        </AppSelect>
    );
}

export default function LessonRecordConfirmSheet({isOpen, onClose, lesson, userName, onSkip, onConfirmed}) {
    const isConfirmed = lesson.confirmed_at !== null;
    const [times, setTimes] = useState(null);
    const currentTimes = times ?? (isConfirmed
        ? {started_at: formatTime(lesson.started_at), ended_at: formatSameDayEndTime(lesson.started_at, lesson.ended_at)}
        : {started_at: formatTime(lesson.scheduled_started_at), ended_at: formatSameDayEndTime(lesson.scheduled_started_at, lesson.scheduled_ended_at)});
    const isTimeValid = currentTimes.started_at < currentTimes.ended_at;

    const close = () => {
        setTimes(null);
        onClose();
    };

    const confirmMutation = useMutation({
        mutationFn: () => trainerLessonsApi.confirmRecord(lesson.id, currentTimes).then(response => response.data.data),
        onSuccess: (confirmedLesson) => {
            setTimes(null);
            onConfirmed(confirmedLesson);
        },
    });

    const description = `${userName} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)} 예약`;

    return (
        <TitledBottomSheet isOpen={isOpen} onClose={close} title="수업을 진행했나요?" description={description}>
            <div className="flex flex-col gap-[9px] px-[22px] pt-[19px]">
                <p className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>실제 수업 시간</p>
                <div className="flex gap-[8px]">
                    <TimeBox label="시작" value={currentTimes.started_at} times={startTimes} onChange={value => setTimes({...currentTimes, started_at: value})}/>
                    <TimeBox label="종료" value={currentTimes.ended_at} times={endTimes} onChange={value => setTimes({...currentTimes, ended_at: value})}/>
                </div>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>예약과 달랐다면 실제 시간을 바꿔 주세요.</p>
            </div>

            <div className="flex gap-[8px] px-[22px] pt-[16px] pb-[22px]">
                {onSkip && <button type="button" onClick={onSkip} disabled={confirmMutation.isPending} className={`w-[108px] ${recordSecondaryButtonClassName}`}>건너뛰기</button>}
                {isTimeValid ? (
                    <button type="button" onClick={() => confirmMutation.mutate()} disabled={confirmMutation.isPending} className={recordPrimaryButtonClassName}>{onSkip ? '진행 확인 후 작성' : '저장하기'}</button>
                ) : (
                    <button type="button" disabled className={recordDisabledButtonClassName}>{onSkip ? '진행 확인 후 작성' : '저장하기'}</button>
                )}
            </div>
        </TitledBottomSheet>
    );
}
