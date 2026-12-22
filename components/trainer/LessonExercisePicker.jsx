'use client';

import ExercisePicker from "@/components/trainer/ExercisePicker";
import {useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import {LESSON_RECORD_WRITE_PATH, LESSON_RECORDS_PATH} from "@/lib/util/constants";

// 지난 수업 일지 작성의 운동추가 목록. 고른 운동은 그 수업의 작성 중인 값이다 (LessonRecordDraftProvider). 다시 누르면 빠진다
// 일지에 이미 있는 운동도 고를 수 있고, 저장하면 그 운동 행에 세트가 더해진다 (서버 LessonJournalExerciseController)
// 이전으로는 수업 일지 작성으로 돌아가고 기록이 없으면 지난 수업 기록 목록으로, 다음으로는 세트 설정으로, + 기구 라이브러리에서 추가는 기구 라이브러리로 간다
// lessonId: 운동을 더할 수업 id (화면 주소)
export default function LessonExercisePicker({lessonId}) {
    const {getJournalExercises, toggleJournalExercise} = useLessonRecordDraft();
    const exerciseAddHref = `${LESSON_RECORD_WRITE_PATH}/${lessonId}/exercises`;

    return (
        <ExercisePicker
            selectedExerciseIds={getJournalExercises(lessonId).map(journalExercise => journalExercise.exercise.id)}
            onToggleExercise={exercise => toggleJournalExercise(lessonId, exercise)}
            fallbackHref={LESSON_RECORDS_PATH}
            nextHref={`${exerciseAddHref}/sets`}
            libraryHref={`${exerciseAddHref}/library`}
        />
    );
}
