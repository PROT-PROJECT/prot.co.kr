'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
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

/*
 * 지난 수업 일지의 진행 확인 시트 (Figma 수정본 지난 수업 일지 · 미확인 수업 확인 1005:21055, 다크 1005:21091, 390x326)
 * 예약 시간이 끝나도록 앱에서 시작하지 않은 수업을 고르면 수업 일지 작성에서 먼저 띄운다. 실제 수업 시간은 예약 시간으로 시작한다
 *   [진행 확인 후 작성]: PATCH /api/trainer/lesson-records/{id}/confirm (started_at, ended_at) 뒤 닫고 그 수업 일지를 쓴다
 *   [건너뛰기]: 이 수업은 기록하지 않고 다음 수업으로 간다 (마지막이면 기록을 끝낸다)
 * 진행을 확인한 수업은 일지를 회원에게 보내기 전까지 실제 수업 시간 [수정]으로 다시 띄운다. 이때는 Figma 에 없어 건너뛰기 없이 [저장하기] 하나다 (정해야할것 트레이너-18)
 * 시간 칸을 고르는 모습은 Figma 에 없어 칸을 누르면 5분 단위 목록 시트(AppSelect)가 이 시트 위에 올라와 고른다 (사용자 지시 12-10). 끝나는 시각은 자정(24:00)까지 고른다. 끝나는 시각이 시작보다 앞이면 누를 수 없다. 지금보다 뒤에 끝난 시간은 서버가 거절한다
 * 다른 바텀시트와 같은 전환이고, 딤(검정 45%)을 누르거나 끌어내리거나 손잡이, X 로 닫는다 (예약 변경/취소 설정 시트와 같은 틀 TitledBottomSheet)
 */

// 5분 단위 시각 'HH:MM'. 시작은 00:00 ~ 23:55, 끝은 00:05 ~ 24:00 (자정에 끝나는 수업)
const startTimes = Array.from({length: 24 * 12}, (_, index) => formatMinutesOfDay(index * 5));
const endTimes = Array.from({length: 24 * 12}, (_, index) => formatMinutesOfDay((index + 1) * 5));

// 고른 값이 5분 단위가 아니어도(앱에서 기록한 시각) 목록에 넣어 그대로 보이게 한다
const getTimeOptions = (times, time) => (times.includes(time) ? times : [...times, time].sort()).map(option => ({value: option, label: option}));

// 다크 시안의 칸은 시트(검정)보다 밝은 회색 바탕이다
const timeBoxClassName = 'flex min-w-0 flex-1 flex-col gap-[3px] rounded-[12px] text-left border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[12px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

// 시각 칸 하나. label: 시작, 종료, times: 고를 수 있는 시각
function TimeBox({label, value, times, onChange}) {
    return (
        <AppSelect title={`${label} 시간`} value={value} options={getTimeOptions(times, value)} onChange={onChange} className={timeBoxClassName}>
            <span className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`w-full font-bold ${titleSmallClassName} ${primaryTextClassName}`}>{value}</span>
        </AppSelect>
    );
}

// isOpen: 열림 여부, onClose: 닫기, lesson: 확인할 수업 (트레이너 수업 상세), userName: 회원 이름
// onSkip: [건너뛰기] (처음 확인할 때만, 없으면 [저장하기] 하나), onConfirmed: 확인을 저장한 뒤 (응답의 수업)
export default function LessonRecordConfirmSheet({isOpen, onClose, lesson, userName, onSkip, onConfirmed}) {
    const isConfirmed = lesson.confirmed_at !== null;
    // 시트는 닫혀 있어도 그려져 있어서, 열 때마다 저장된 값으로 시작한다 (열려 있는 동안 고른 값은 times 에 둔다)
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

    const queryClient = useQueryClient();
    const [isNoShowOpen, setIsNoShowOpen] = useState(false);
    const noShowMutation = useMutation({
        mutationFn: () => trainerLessonConfirmationsApi.noShow(lesson.id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['trainer']});
            setIsNoShowOpen(false);
            if (onSkip) onSkip();
            else close();
        },
    });

    // 안내 문구의 회원 이름은 API 값이라 길면 줄이 늘어난다. Figma 가운뎃점은 쉼표로 쓰고, 날짜와 시간은 한 덩어리로 이어 '5월 12일 14:00 - 15:00 예약' 으로 쓴다 (사용자 지시 12-07)
    const description = `${userName} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)} 예약`;

    return (
        <>
        <TitledBottomSheet isOpen={isOpen} onClose={close} title="수업을 진행했나요?" description={description}>
            <div className="flex flex-col gap-[9px] px-[22px] pt-[19px]">
                <p className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>실제 수업 시간</p>
                <div className="flex gap-[8px]">
                    <TimeBox label="시작" value={currentTimes.started_at} times={startTimes} onChange={value => setTimes({...currentTimes, started_at: value})}/>
                    <TimeBox label="종료" value={currentTimes.ended_at} times={endTimes} onChange={value => setTimes({...currentTimes, ended_at: value})}/>
                </div>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>예약과 달랐다면 실제 시간을 바꿔 주세요.</p>
                {!isConfirmed && (
                    <button type="button" onClick={() => setIsNoShowOpen(true)} className={`self-start cursor-pointer underline ${bodySmallClassName} ${secondaryTextClassName}`}>회원이 오지 않았어요 (노쇼 처리)</button>
                )}
            </div>

            {/* 저장하는 동안 다시 누르지 않게 막는다 */}
            <div className="flex gap-[8px] px-[22px] pt-[16px] pb-[22px]">
                {onSkip && <button type="button" onClick={onSkip} disabled={confirmMutation.isPending} className={`w-[108px] ${recordSecondaryButtonClassName}`}>건너뛰기</button>}
                {isTimeValid ? (
                    <button type="button" onClick={() => confirmMutation.mutate()} disabled={confirmMutation.isPending} className={recordPrimaryButtonClassName}>{onSkip ? '진행 확인 후 작성' : '저장하기'}</button>
                ) : (
                    <button type="button" disabled className={recordDisabledButtonClassName}>{onSkip ? '진행 확인 후 작성' : '저장하기'}</button>
                )}
            </div>
        </TitledBottomSheet>
        <ConfirmModal isOpen={isNoShowOpen} onClose={() => setIsNoShowOpen(false)} title="노쇼로 처리할까요?" description="센터 규정에 따라 PT 1회가 차감돼요." confirmLabel="노쇼 처리" onConfirm={() => noShowMutation.mutate()} isConfirmDisabled={noShowMutation.isPending} cancelLabel="닫기" onCancel={() => setIsNoShowOpen(false)}/>
        </>
    );
}
