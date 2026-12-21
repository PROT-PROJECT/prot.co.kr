'use client';

import ExerciseLibraryPicker from "@/components/trainer/ExerciseLibraryPicker";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";

export default function RoutineLibraryPicker({centerUserId}) {
    const {routineExercises, toggleExercise} = useRoutineDraft();

    return (
        <ExerciseLibraryPicker
            selectedExerciseIds={routineExercises.map(routineExercise => routineExercise.exercise.id)}
            onAddExercise={toggleExercise}
            exerciseAddHref={`/trainer/users/${centerUserId}/routines/new/exercises`}
        />
    );
}
