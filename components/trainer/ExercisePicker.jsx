'use client';

import Link from "next/link";
import ExerciseCardList from "@/components/trainer/ExerciseCardList";
import {useExerciseSearchParams} from "@/components/trainer/ExerciseFilter";
import {disabledNextButtonClassName, exerciseBottomBarClassName, libraryButtonClassName, nextButtonClassName, previousButtonClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import trainerExercisesApi from "@/lib/api/trainer/trainerExercisesApi";
import {getHrefWithSearchParams} from "@/lib/util/utils";

// 트레이너앱 운동 추가의 운동 카드 목록과 하단 버튼 띠. Figma 운동추가_트레이너(1:12649), 다크(31:28663)
// 목록은 주소의 검색어, 부위(ExerciseFilter)로 거른 지금 센터의 보유 기구다 (GET /api/trainer/exercises, 설계 09 화면별 API 66, 정해야할것 09-A)
//   보유 기구는 대표 웹과 같은 센터 트레이너(기구 라이브러리에서 가져오기)도 바꾸는 목록이라 앱 기본 staleTime(30초)으로 받는다
// 운동 카드는 Figma 에 고른 모습(Exercise 83 Selected)과 고르지 않은 모습(Exercise 84 Default)이 있어서 눌러 고르고 푼다. 카드 목록은 기구 라이브러리와 같이 쓴다 (ExerciseCardList)
// 회원 일지 작성(RoutineExercisePicker)과 지난 수업 일지 작성의 운동 추가(LessonExercisePicker)가 같이 쓴다. 고른 운동은 각 흐름의 작성 중인 값에 두고, 다시 누르면 빠진다
// 보유 기구에 없는 운동은 기구 라이브러리에서 가져온다 (고객 요청 12-11 '운동추가를 누르고 추가할 운동이 없을 때 라이브러리에서 추가'). Figma 운동추가에는 버튼이 없어
//   회원 일지 작성의 + 기구 라이브러리에서 추가와 같은 점선 버튼을 목록 끝(다음 페이지가 없을 때)과 빈 목록 안내 아래에 둔다
// 이동
//   이전으로 → 이전 화면으로 돌아가고, 기록이 없으면 fallbackHref(이 화면으로 들어오는 작성 화면)로 간다
//   다음으로 → 세트 설정(1:12818, nextHref). 운동을 하나 이상 고르기 전에는 누를 수 없다 (PROT / Button Disabled 모습)
//   + 기구 라이브러리에서 추가 → 기구 라이브러리(libraryHref). 지금 검색어, 부위를 넘겨 같은 조건으로 찾는다
//   운동 추가, 기구 라이브러리, 세트 설정은 작성 화면에서 운동을 더하는 한 단계라 기록을 바꿔(replace) 오가고, 기록에는 한 칸만 남긴다. 세트 설정의 저장하기, 뒤로가기가 작성 화면으로 바로 돌아간다

// selectedExerciseIds: 고른 운동 id 목록, onToggleExercise: 운동 카드를 눌렀을 때 (운동), fallbackHref: 돌아갈 기록이 없을 때 갈 작성 화면
// nextHref: 세트 설정 주소, libraryHref: 기구 라이브러리 주소
// 고른 운동은 세트 설정, 기구 라이브러리에 갔다 돌아와도 남게 부르는 쪽이 흐름의 레이아웃에 둔 작성 중인 값으로 넘긴다
export default function ExercisePicker({selectedExerciseIds, onToggleExercise, fallbackHref, nextHref, libraryHref}) {
    const goBack = useGoBack(fallbackHref);
    const params = useExerciseSearchParams();

    return (
        <>
            {/* 보유 기구가 아직 없는 센터는 검색 조건이 없어도 비어 있다 (새로 가입한 센터는 빈 목록으로 시작한다) */}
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
