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

// 트레이너앱 기구 라이브러리의 운동 카드 목록과 하단 버튼 띠 (고객 요청 12-11, 정해야할것 09-A). Figma 에 화면이 없어 운동추가(1:12649) 모습을 그대로 쓴다
// 목록은 관리자가 등록한 운동 전체이고, 가져올 수 있는 운동(보유하지 않은 운동)이 먼저, 지금 센터가 보유한 운동이 뒤에 온다 (GET /api/trainer/library-exercises 의 is_owned)
//   보유한 운동도 보여서 찾는 운동이 이미 보유 기구에 있는지 알 수 있다. 카드에 '보유 중'을 그리고, 누르면 고르지 않고 보유 중이라는 알림을 띄운다 (사용자 지시 12-14)
//   검색어, 부위는 운동추가와 같이 주소(?word=, ?part=)에 둔다. 카드 목록은 운동추가와 같이 쓴다 (ExerciseCardList)
// 카드를 눌러 여러 개 고르고 추가하기를 누르면 지금 센터의 보유 기구에 더한다 (POST /api/trainer/center-exercises). 같은 센터 트레이너 모두의 운동추가에 보인다
//   더한 운동은 작성 중인 일지에도 고른 운동으로 넣고 운동추가로 돌아간다 (고객 요청 '추가하면 선택할 수 있는 운동에 자동 저장'). 운동추가와 기구 라이브러리 목록은 다시 받는다
//   고른 운동은 검색어, 부위를 바꿔도 남는다. 추가하는 동안은 다시 누를 수 없다
//   관리자가 그사이 지운 운동이 있으면 서버 문구('없는 운동입니다.')가 알림으로 뜨고, 목록을 다시 받아 지운 운동이 빠지며 고른 운동을 비워 다시 고르게 한다
//   추가하는 사이 머리줄이나 기기 뒤로가기로 이 화면을 떠났으면 일지에 넣지 않고 운동추가로도 옮기지 않는다 (보유 기구에는 더해진다)
// 이동
//   이전으로 → 운동추가(exerciseAddHref). 지금 검색어, 부위를 넘긴다
//   추가하기 → 운동추가(같은 주소)
//   운동 추가, 기구 라이브러리, 세트 설정은 작성 화면에서 운동을 더하는 한 단계라 기록을 바꿔(replace) 오간다. 머리줄 뒤로가기는 작성 화면으로 돌아간다 (ExerciseAddScreen)

// 이미 보유한 운동을 눌렀을 때 알림. 390 폭에서 한 줄에 들어가게 짧게 둔다 (Toast 는 줄을 바꾸지 않는다)
const OWNED_EXERCISE_MESSAGE = '이미 보유 기구에 있는 운동이에요';

const isOwnedExercise = (exercise) => exercise.is_owned === 1;

// selectedExerciseIds: 작성 중인 일지에 고른 운동 id 목록, onAddExercise: 보유 기구에 더한 운동을 작성 중인 일지에 넣는다 (운동), exerciseAddHref: 운동추가 주소
export default function ExerciseLibraryPicker({selectedExerciseIds, onAddExercise, exerciseAddHref}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useExerciseSearchParams();
    // 이 화면에서 고른 운동 (운동 행 그대로). 작성 중인 일지에는 추가하기가 끝나야 넣는다
    const [pickedExercises, setPickedExercises] = useState([]);
    const toast = useToast();
    const exerciseAddLinkHref = getHrefWithSearchParams(exerciseAddHref, params);

    const addMutation = useMutation({
        mutationFn: (exercises) => trainerCenterExercisesApi.store({exercise_ids: exercises.map(exercise => exercise.id)}),
        // 보유 기구가 바뀌어 운동추가와 기구 라이브러리 목록이 달라진다. 실패했을 때도 관리자가 그사이 지운 운동이 빠지게 다시 받는다
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ['trainer', 'exercises']});
            queryClient.invalidateQueries({queryKey: ['trainer', 'library-exercises']});
        },
        onError: () => setPickedExercises([]),
    });

    // 일지에 넣고 운동추가로 옮기는 것은 mutate 에 넘긴다. 응답 전에 이 화면을 떠났으면 불리지 않는다
    const addPickedExercises = () => addMutation.mutate(pickedExercises, {
        onSuccess: (response, exercises) => {
            // 일지에 이미 있는 운동(보유 기구에서 빠진 뒤 다시 가져온 운동)은 다시 넣으면 빠지므로 넘기지 않는다
            exercises.filter(exercise => !selectedExerciseIds.includes(exercise.id)).forEach(onAddExercise);
            router.replace(exerciseAddLinkHref);
        },
    });

    const isPickedExercise = (exercise) => pickedExercises.some(pickedExercise => pickedExercise.id === exercise.id);

    // 보유한 운동은 고르지 않고 알림만 띄운다. 고른 뒤에 그사이 보유 기구가 된 운동은 풀 수 있게 그대로 푼다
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
            {/* 보유한 운동도 보이므로 검색 조건 없이 비는 것은 관리자가 운동을 하나도 등록하지 않았을 때뿐이다 */}
            <ExerciseCardList
                queryKey={['trainer', 'library-exercises']}
                fetchExercises={pageParams => trainerLibraryExercisesApi.index(pageParams).then(response => response.data)}
                params={params}
                emptyText="라이브러리에 등록된 운동이 없어요"
                isSelected={isPickedExercise}
                onToggle={togglePickedExercise}
                isOwned={isOwnedExercise}
            />

            {/* 운동추가와 같은 하단 버튼 띠 (ExercisePicker) */}
            <div className={exerciseBottomBarClassName}>
                <Link href={exerciseAddLinkHref} replace className={previousButtonClassName}>이전으로</Link>
                {pickedExercises.length > 0 ? (
                    // 더한 뒤 운동추가로 옮겨 가는 동안에도 다시 누르지 않게 막는다
                    <button type="button" onClick={addPickedExercises} disabled={addMutation.isPending || addMutation.isSuccess} className={nextButtonClassName}>
                        {pickedExercises.length}개 추가하기
                    </button>
                ) : (
                    <button type="button" disabled className={disabledNextButtonClassName}>추가하기</button>
                )}
            </div>

            {/* 하단 버튼 띠(위 여백 14px, 버튼 48px, 아래 여백 24px) 위로 12px 띄운다 */}
            <Toast toast={toast} hasCheckIcon={false} className="bottom-[calc(98px+env(safe-area-inset-bottom))]"/>
        </>
    );
}
