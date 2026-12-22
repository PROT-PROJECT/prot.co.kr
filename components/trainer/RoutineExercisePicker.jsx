'use client';

import ExercisePicker from "@/components/trainer/ExercisePicker";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";

// 회원 일지 작성의 운동추가 목록. 고른 운동은 일지의 구성 운동이다 (RoutineDraftProvider). 일지에 이미 있는 운동은 고른 모습으로 보이고, 다시 누르면 일지에서 빠진다
// 이전으로는 기록이 없으면 회원 일지 작성(/trainer/users/{id}/routines/new)으로, 다음으로는 세트 설정(/trainer/users/{id}/routines/new/sets)으로 간다
// + 기구 라이브러리에서 추가는 기구 라이브러리(/trainer/users/{id}/routines/new/library)로 간다
// centerUserId: 일지를 쓰는 회원(CenterUser) id (화면 주소에 쓴다)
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
