'use client';

import ExercisePicker from "@/components/trainer/ExercisePicker";
import {useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import {LESSON_RECORD_WRITE_PATH, LESSON_RECORDS_PATH} from "@/lib/util/constants";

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
