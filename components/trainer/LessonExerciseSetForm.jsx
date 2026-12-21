'use client';

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {ExerciseSetScreen, ExerciseSetTable, ExerciseTabs} from "@/components/trainer/ExerciseSetTable";
import {toJournalExercisesParams, useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import useGoBack from "@/hooks/useGoBack";
import {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_RECORD_WRITE_PATH, LESSON_RECORDS_PATH} from "@/lib/util/constants";

export default function LessonExerciseSetForm({lessonId}) {
    const queryClient = useQueryClient();
    const {getJournalExercises, changeJournalExerciseSets, createKey} = useLessonRecordDraft();
    const journalExercises = getJournalExercises(lessonId);
    const [selectedExerciseId, setSelectedExerciseId] = useState(journalExercises.length > 0 ? journalExercises[0].exercise.id : null);
    const goBackToRecordWrite = useGoBack(LESSON_RECORDS_PATH);
    const selectedExercise = journalExercises.find(journalExercise => journalExercise.exercise.id === selectedExerciseId);

    const saveMutation = useMutation({
        mutationFn: () => trainerLessonsApi.storeJournalExercises(lessonId, toJournalExercisesParams(journalExercises)).then(response => response.data.data),
        onSuccess: (savedLesson) => {
            queryClient.setQueryData(trainerLessonQueryKey(savedLesson.id), savedLesson);
            goBackToRecordWrite();
            return queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => query.queryKey[2] !== savedLesson.id});
        },
    });

    return (
        <ExerciseSetScreen
            fallbackHref={LESSON_RECORDS_PATH}
            previousHref={`${LESSON_RECORD_WRITE_PATH}/${lessonId}/exercises`}
            onSave={() => saveMutation.mutate()}
            isSaveDisabled={selectedExercise === undefined || saveMutation.isPending || saveMutation.isSuccess}
        >
            {selectedExercise === undefined ? (
                <EmptyNotice className="mt-[26px] text-center">고른 운동이 없어요</EmptyNotice>
            ) : (
                <>
                    <ExerciseTabs exercises={journalExercises.map(journalExercise => journalExercise.exercise)} selectedExerciseId={selectedExercise.exercise.id} onSelect={setSelectedExerciseId}/>
                    <ExerciseSetTable
                        exerciseName={selectedExercise.exercise.name}
                        sets={selectedExercise.sets}
                        onChangeSets={updateSets => changeJournalExerciseSets(lessonId, selectedExercise.exercise.id, updateSets)}
                        createSet={lastSet => ({key: createKey(), weight: lastSet.weight, reps: lastSet.reps})}
                    />
                </>
            )}
        </ExerciseSetScreen>
    );
}
