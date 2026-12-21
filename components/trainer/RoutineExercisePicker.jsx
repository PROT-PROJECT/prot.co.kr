'use client';

import ExercisePicker from "@/components/trainer/ExercisePicker";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";

export default function RoutineExercisePicker({centerUserId}) {
    const {routineExercises, toggleExercise} = useRoutineDraft();
    const routineFormHref = `/trainer/users/${centerUserId}/routines/new`;

    return (
        <ExercisePicker
            selectedExerciseIds={routineExercises.map(routineExercise => routineExercise.exercise.id)}
            onToggleExercise={toggleExercise}
            fallbackHref={routineFormHref}
            nextHref={`${routineFormHref}/sets`}
            libraryHref={`${routineFormHref}/library`}
        />
    );
}
