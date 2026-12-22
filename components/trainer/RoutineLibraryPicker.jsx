'use client';

import ExerciseLibraryPicker from "@/components/trainer/ExerciseLibraryPicker";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";

// 회원 일지 작성의 기구 라이브러리 목록. 보유 기구에 더한 운동은 일지의 구성 운동으로도 넣는다 (RoutineDraftProvider)
// 이전으로, 추가하기는 운동추가(/trainer/users/{id}/routines/new/exercises)로 간다
// centerUserId: 일지를 쓰는 회원(CenterUser) id (화면 주소에 쓴다)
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
