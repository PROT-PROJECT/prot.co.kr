'use client';

import LessonConfirmModal from "@/components/trainer/LessonConfirmModal";
import {brandTextClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import {formatHourMinutes, getMinutesUntil} from "@/lib/util/utils";

// 수업시작확정 모달. Figma 수정본 수업시작확정(1:12119), 다크(31:27722). 수업종료확정과 같은 LessonConfirmModal 에 문구만 넘긴다
// 회원 상세의 오늘의 PT 카드(TodayLessonCard)와 홈 다음 수업 카드(TrainerNextLessonCard)의 [수업 시작]이 띄운다
// 지금 시작하기는 수업 루틴 선택(/trainer/users/{id}/lesson-routines?lesson={수업 id})으로 가고, 시작 API 는 그 화면이 부른다 (설계 08 프론트 연동 2)
// 예정 시간까지 대기는 모달을 닫는다(CLOSE). 예정 시간이 지난 수업은 '예정 시간을 10분 넘겼어요' 로 쓰고 닫는 버튼은 '닫기' 다 (확정된 것 트레이너연동-11)

// 모달 둘째 줄. 예정 시간 전이면 남은 시간, 예정 시각의 1분 안이면 예정 시간, 지났으면 지난 시간. 모달을 열 때 여는 쪽이 다시 그려져 그때 다시 센다
function StartTimeNotice({lesson}) {
    const minutesUntilStart = getMinutesUntil(lesson.scheduled_started_at);
    if (minutesUntilStart > 0) {
        return <>예정 시간 <span className={brandTextClassName}>{formatHourMinutes(minutesUntilStart)} 전</span>이에요. 미리 시작할까요?</>;
    }
    if (minutesUntilStart === 0) return <>예정 시간이에요. 지금 시작할까요?</>;

    return <>예정 시간을 <span className={brandTextClassName}>{formatHourMinutes(-minutesUntilStart)}</span> 넘겼어요. 지금 시작할까요?</>;
}

// isOpen: 열림 여부, onClose: 닫기, lesson: 시작할 수업 (LessonResource), userName: 회원 이름, centerUserId: 회원(CenterUser) id
export default function LessonStartConfirmModal({isOpen, onClose, lesson, userName, centerUserId}) {
    return (
        <LessonConfirmModal isOpen={isOpen} onClose={onClose} title="수업을 시작할까요?" confirmLabel="지금 시작하기" confirmHref={`/trainer/users/${centerUserId}/lesson-routines?lesson=${lesson.id}`} cancelLabel={getMinutesUntil(lesson.scheduled_started_at) <= 0 ? '닫기' : undefined}>
            {/* Figma 는 두 줄로 나눠 쓴 문구다. 회원 이름은 길면 줄이 늘어난다 */}
            <span className={`wrap-anywhere ${primaryTextClassName}`}>{userName}</span> 회원의 {lesson.round}회차 PT가<br/>
            {/* 닫히며 흐려지는 동안에도 글을 남겨 모달 높이가 바뀌지 않게 한다 */}
            <StartTimeNotice lesson={lesson}/>
        </LessonConfirmModal>
    );
}
