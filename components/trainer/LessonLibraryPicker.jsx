'use client';

import ExerciseLibraryPicker from "@/components/trainer/ExerciseLibraryPicker";
import {useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import {LESSON_RECORD_WRITE_PATH} from "@/lib/util/constants";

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
