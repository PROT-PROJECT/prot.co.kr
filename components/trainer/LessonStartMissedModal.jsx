'use client';

import LessonConfirmModal from "@/components/trainer/LessonConfirmModal";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatBookingTimeRange, formatMonthDay} from "@/lib/util/utils";

export default function LessonStartMissedModal({isOpen, onClose, lesson, userName}) {
    return (
        <LessonConfirmModal isOpen={isOpen} onClose={onClose} title="예약 시간이 지났어요" confirmLabel="지난 수업 기록" confirmHref={LESSON_RECORDS_PATH} cancelLabel="닫기">
            <span className={`wrap-anywhere ${primaryTextClassName}`}>
                {`${userName} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)}`}<br/>
                실제로 진행했다면 일지를 작성해 주세요.
            </span>
        </LessonConfirmModal>
    );
}
