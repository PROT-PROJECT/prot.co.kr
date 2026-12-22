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

/*
 * 지난 수업 일지 작성의 운동 추가 세트 설정. Figma 에 지난 수업에 운동을 더하는 화면이 없어 회원 일지 작성의 세트 설정(1:12818)을 그대로 쓴다 (사용자 지시 12-08, 정해야할것 트레이너-18)
 * 운동 탭과 세트 표는 ExerciseSetTable 이다. 세트마다 실제로 한 무게와 횟수를 넣는다. 수업일지 세트에는 분류가 없어 세트 번호 아래 분류 글자를 쓰지 않고,
 * 루틴의 목표값인 세트 간 설정(휴식, 템포, 목표 RPE)과 운동별 코멘트 칸도 두지 않는다 (코멘트는 수업일지 작성, 수정에서 쓴다)
 * 이동
 *   이전으로 → 운동추가(/trainer/lessons/records/write/{수업 id}/exercises)로 기록을 바꿔 간다
 *   뒤로가기 → 이전 화면(수업 일지 작성)으로 돌아간다. 기록이 없으면 지난 수업 기록 목록으로 간다
 *   저장하기 → 고른 운동과 세트를 일지에 더하고(POST /api/trainer/lessons/{id}/journal/exercises) 수업 일지 작성으로 돌아간다. 돌아가면 운동 기록 줄에 더한 운동이 보인다
 * 새로고침 등으로 작성 중인 값이 사라져 고른 운동이 없으면 안내만 두고 저장하기를 누를 수 없다
 */

// lessonId: 운동을 더할 수업 id (화면 주소)
export default function LessonExerciseSetForm({lessonId}) {
    const queryClient = useQueryClient();
    const {getJournalExercises, changeJournalExerciseSets, createKey} = useLessonRecordDraft();
    const journalExercises = getJournalExercises(lessonId);
    const [selectedExerciseId, setSelectedExerciseId] = useState(journalExercises.length > 0 ? journalExercises[0].exercise.id : null);
    const goBackToRecordWrite = useGoBack(LESSON_RECORDS_PATH);
    const selectedExercise = journalExercises.find(journalExercise => journalExercise.exercise.id === selectedExerciseId);

    // 더한 운동이 수업 일지 작성의 운동 기록 줄과 회원 상세 PT 내역(총 볼륨)에 보이게 받은 수업을 먼저 캐시에 넣고, 수업 목록을 다시 받는다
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
