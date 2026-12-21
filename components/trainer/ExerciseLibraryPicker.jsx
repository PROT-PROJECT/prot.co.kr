'use client';

import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Toast, {useToast} from "@/components/app/Toast";
import ExerciseCardList from "@/components/trainer/ExerciseCardList";
import {useExerciseSearchParams} from "@/components/trainer/ExerciseFilter";
import {disabledNextButtonClassName, exerciseBottomBarClassName, nextButtonClassName, previousButtonClassName} from "@/components/trainer/trainerClassNames";
import trainerCenterExercisesApi from "@/lib/api/trainer/trainerCenterExercisesApi";
import trainerLibraryExercisesApi from "@/lib/api/trainer/trainerLibraryExercisesApi";
import {getHrefWithSearchParams} from "@/lib/util/utils";

const OWNED_EXERCISE_MESSAGE = '이미 보유 기구에 있는 운동이에요';

const isOwnedExercise = (exercise) => exercise.is_owned === 1;

export default function ExerciseLibraryPicker({selectedExerciseIds, onAddExercise, exerciseAddHref}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useExerciseSearchParams();
    const [pickedExercises, setPickedExercises] = useState([]);
    const toast = useToast();
    const exerciseAddLinkHref = getHrefWithSearchParams(exerciseAddHref, params);

    const addMutation = useMutation({
        mutationFn: (exercises) => trainerCenterExercisesApi.store({exercise_ids: exercises.map(exercise => exercise.id)}),
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ['trainer', 'exercises']});
            queryClient.invalidateQueries({queryKey: ['trainer', 'library-exercises']});
        },
        onError: () => setPickedExercises([]),
    });

    const addPickedExercises = () => addMutation.mutate(pickedExercises, {
        onSuccess: (response, exercises) => {
            exercises.filter(exercise => !selectedExerciseIds.includes(exercise.id)).forEach(onAddExercise);
            router.replace(exerciseAddLinkHref);
        },
    });

    const isPickedExercise = (exercise) => pickedExercises.some(pickedExercise => pickedExercise.id === exercise.id);

    const togglePickedExercise = (exercise) => {
        if (isOwnedExercise(exercise) && !isPickedExercise(exercise)) {
            toast.show(OWNED_EXERCISE_MESSAGE);
            return;
        }

        setPickedExercises(currentExercises => (currentExercises.some(currentExercise => currentExercise.id === exercise.id)
            ? currentExercises.filter(currentExercise => currentExercise.id !== exercise.id)
            : [...currentExercises, exercise]));
    };

    return (
        <>
            <ExerciseCardList
                queryKey={['trainer', 'library-exercises']}
                fetchExercises={pageParams => trainerLibraryExercisesApi.index(pageParams).then(response => response.data)}
                params={params}
                emptyText="라이브러리에 등록된 운동이 없어요"
                isSelected={isPickedExercise}
                onToggle={togglePickedExercise}
                isOwned={isOwnedExercise}
            />

            <div className={exerciseBottomBarClassName}>
                <Link href={exerciseAddLinkHref} replace className={previousButtonClassName}>이전으로</Link>
                {pickedExercises.length > 0 ? (
                    <button type="button" onClick={addPickedExercises} disabled={addMutation.isPending || addMutation.isSuccess} className={nextButtonClassName}>
                        {pickedExercises.length}개 추가하기
                    </button>
                ) : (
                    <button type="button" disabled className={disabledNextButtonClassName}>추가하기</button>
                )}
            </div>

            <Toast toast={toast} hasCheckIcon={false} className="bottom-[calc(98px+env(safe-area-inset-bottom))]"/>
        </>
    );
}
