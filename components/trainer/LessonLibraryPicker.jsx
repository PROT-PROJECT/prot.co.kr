'use client';

import ExerciseLibraryPicker from "@/components/trainer/ExerciseLibraryPicker";
import {useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import {LESSON_RECORD_WRITE_PATH} from "@/lib/util/constants";

// 지난 수업 일지 작성의 기구 라이브러리 목록. 보유 기구에 더한 운동은 그 수업의 작성 중인 값에도 넣는다 (LessonRecordDraftProvider)
// 이전으로, 추가하기는 운동추가(/trainer/lessons/records/write/{수업 id}/exercises)로 간다
// lessonId: 운동을 더할 수업 id (화면 주소)
export default function LessonLibraryPicker({lessonId}) {
    const {getJournalExercises, toggleJournalExercise} = useLessonRecordDraft();

    return (
        <ExerciseLibraryPicker
            selectedExerciseIds={getJournalExercises(lessonId).map(journalExercise => journalExercise.exercise.id)}
            onAddExercise={exercise => toggleJournalExercise(lessonId, exercise)}
            exerciseAddHref={`${LESSON_RECORD_WRITE_PATH}/${lessonId}/exercises`}
        />
    );
}
