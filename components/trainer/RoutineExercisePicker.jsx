'use client';

import ExercisePicker from "@/components/trainer/ExercisePicker";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {getObjectParticle} from "@/lib/util/utils";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";

// 회원 일지 작성의 운동추가 목록. 고른 운동은 일지의 구성 운동이다 (RoutineDraftProvider). 일지에 이미 있는 운동은 고른 모습으로 보이고, 다시 누르면 일지에서 빠진다
// 이전으로는 기록이 없으면 회원 일지 작성(/trainer/users/{id}/routines/new)으로, 다음으로는 세트 설정(/trainer/users/{id}/routines/new/sets)으로 간다
// + 기구 라이브러리에서 추가는 기구 라이브러리(/trainer/users/{id}/routines/new/library)로 간다
// centerUserId: 일지를 쓰는 회원(CenterUser) id (화면 주소에 쓴다)
export default function RoutineExercisePicker({centerUserId}) {
    const {routineExercises, toggleExercise} = useRoutineDraft();
    const routineFormHref = `/trainer/users/${centerUserId}/routines/new`;
    const {openDialog, dialogProps} = useTrainerDialog();

    // 세트를 설정해 둔 운동을 빼면 설정도 사라져 먼저 묻는다 (Figma 12 운동 삭제)
    const toggle = (exercise) => {
        const added = routineExercises.find(routineExercise => routineExercise.exercise.id === exercise.id);
        const isConfigured = added !== undefined && (added.comment !== '' || added.routineSets.length > 1 || added.routineSets.some(set => set.weight > 0 || set.reps > 0));
        if (!isConfigured) return toggleExercise(exercise);
        openDialog({
            title: '운동을 삭제할까요?',
            description: `${exercise.name}${getObjectParticle(exercise.name)} 삭제하면\n이 운동의 세트 설정도 함께 사라져요.`,
            confirmLabel: '운동 삭제',
            cancelLabel: '취소',
            onConfirm: () => toggleExercise(exercise),
        });
    };

    return (
        <>
            <ExercisePicker
                selectedExerciseIds={routineExercises.map(routineExercise => routineExercise.exercise.id)}
                onToggleExercise={toggle}
                fallbackHref={routineFormHref}
                nextHref={`${routineFormHref}/sets`}
                libraryHref={`${routineFormHref}/library`}
            />
            <TrainerDialog {...dialogProps}/>
        </>
    );
}
