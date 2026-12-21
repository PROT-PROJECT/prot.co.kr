'use client';

import Link from "next/link";
import ExerciseCardList from "@/components/trainer/ExerciseCardList";
import {useExerciseSearchParams} from "@/components/trainer/ExerciseFilter";
import {disabledNextButtonClassName, exerciseBottomBarClassName, libraryButtonClassName, nextButtonClassName, previousButtonClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import trainerExercisesApi from "@/lib/api/trainer/trainerExercisesApi";
import {getHrefWithSearchParams} from "@/lib/util/utils";

export default function ExercisePicker({selectedExerciseIds, onToggleExercise, fallbackHref, nextHref, libraryHref}) {
    const goBack = useGoBack(fallbackHref);
    const params = useExerciseSearchParams();

    return (
        <>
            <ExerciseCardList
                queryKey={['trainer', 'exercises']}
                fetchExercises={pageParams => trainerExercisesApi.index(pageParams).then(response => response.data)}
                params={params}
                emptyText="아직 센터 보유 기구가 없어요"
                isSelected={exercise => selectedExerciseIds.includes(exercise.id)}
                onToggle={onToggleExercise}
                footer={(
                    <Link href={getHrefWithSearchParams(libraryHref, params)} replace className={libraryButtonClassName}>
                        + 기구 라이브러리에서 추가
                    </Link>
                )}
            />

            <div className={exerciseBottomBarClassName}>
                <button type="button" onClick={goBack} className={previousButtonClassName}>이전으로</button>
                {selectedExerciseIds.length > 0 ? (
                    <Link href={nextHref} replace className={nextButtonClassName}>다음으로</Link>
                ) : (
                    <button type="button" disabled className={disabledNextButtonClassName}>다음으로</button>
                )}
            </div>
        </>
    );
}
