'use client';

import LessonConfirmModal from "@/components/trainer/LessonConfirmModal";
import {brandTextClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import {formatHourMinutes, getMinutesUntil} from "@/lib/util/utils";

function StartTimeNotice({lesson}) {
    const minutesUntilStart = getMinutesUntil(lesson.scheduled_started_at);
    if (minutesUntilStart > 0) {
        return <>예정 시간 <span className={brandTextClassName}>{formatHourMinutes(minutesUntilStart)} 전</span>이에요. 미리 시작할까요?</>;
    }
    if (minutesUntilStart === 0) return <>예정 시간이에요. 지금 시작할까요?</>;

    return <>예정 시간을 <span className={brandTextClassName}>{formatHourMinutes(-minutesUntilStart)}</span> 넘겼어요. 지금 시작할까요?</>;
}

export default function LessonStartConfirmModal({isOpen, onClose, lesson, userName, centerUserId}) {
    return (
        <LessonConfirmModal isOpen={isOpen} onClose={onClose} title="수업을 시작할까요?" confirmLabel="지금 시작하기" confirmHref={`/trainer/users/${centerUserId}/lesson-routines?lesson=${lesson.id}`} cancelLabel={getMinutesUntil(lesson.scheduled_started_at) <= 0 ? '닫기' : undefined}>
            <span className={`wrap-anywhere ${primaryTextClassName}`}>{userName}</span> 회원의 {lesson.round}회차 PT가<br/>
            <StartTimeNotice lesson={lesson}/>
        </LessonConfirmModal>
    );
}
