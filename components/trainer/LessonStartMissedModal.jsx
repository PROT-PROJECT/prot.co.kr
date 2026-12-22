'use client';

import LessonConfirmModal from "@/components/trainer/LessonConfirmModal";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatBookingTimeRange, formatMonthDay} from "@/lib/util/utils";

/*
 * 예약 시간이 지난 수업을 시작하려 할 때 띄우는 모달. Figma 수정본 수업 시작 시도 · 예약 시간이 지난 경우(1005:22271, 다크 1005:22280) 342x230
 * 예약 시간이 끝나도록 시작하지 않은 수업(is_start_missed)은 서버도 시작을 거절하고(지난 수업 기록에서 일지를 쓴다), 회원 상세 오늘의 PT 카드 [수업 시작하기]가 수업시작확정 대신 이 모달을 띄운다
 * 수업시작확정과 같은 틀이라 LessonConfirmModal 에 문구만 넘긴다. 이 모달만 설명이 text primary 색이다
 * [지난 수업 기록]은 작성할 수업 선택으로 간다. 닫기는 모달을 닫는다. 잃는 것이 없어 딤을 눌러도 닫는다
 * Figma 가운뎃점은 쉼표, 시간 사이 긴 줄표는 ' - ' 로 쓴다 (연동-6)
 */

// isOpen: 열림 여부, onClose: 닫기, lesson: 시작하려던 수업, userName: 회원 이름
export default function LessonStartMissedModal({isOpen, onClose, lesson, userName}) {
    return (
        <LessonConfirmModal isOpen={isOpen} onClose={onClose} title="예약 시간이 지났어요" confirmLabel="지난 수업 기록" confirmHref={LESSON_RECORDS_PATH} cancelLabel="닫기">
            {/* 회원 이름은 API 값이라 길면 줄이 늘어난다 */}
            <span className={`wrap-anywhere ${primaryTextClassName}`}>
                {`${userName} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)}`}<br/>
                실제로 진행했다면 일지를 작성해 주세요.
            </span>
        </LessonConfirmModal>
    );
}
