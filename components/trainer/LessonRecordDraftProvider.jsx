'use client';

import {createContext, useContext, useRef, useState} from "react";

/*
 * 지난 수업 일지 작성 중인 값. 수업 일지 작성(/trainer/lessons/records/write), 운동 추가(/write/{수업 id}/exercises), 세트 설정(/write/{수업 id}/exercises/sets)이 같이 쓴다
 * 세 화면은 다른 주소라 화면을 옮기면 각 화면이 처음 상태로 다시 그려진다. 같은 레이아웃(records/write/layout.jsx)에 값을 둬서
 * 운동을 추가하러 갔다 돌아와도 쓰던 수업 총평이 남게 한다. 지난 수업 일지 작성 흐름을 벗어나면 값도 사라진다
 *   reviews: 수업마다 쓰던 총평 {수업 id: 글}. 고친 적 없는 수업은 없고, 수업 일지 작성이 저장된 총평으로 채운다
 *   exerciseDrafts: 수업마다 운동 추가에서 고른 운동과 세트 {수업 id: [{exercise(id, name, equipment), sets: [{key(화면 안 구분 값), weight, reps}]}]}. 운동 하나는 한 번만 고른다
 *     수업 일지 작성 화면이 그려질 때마다 비운다 (운동 추가는 매번 처음부터 고르고, 저장한 뒤 앞으로 가기로 세트 설정이 다시 열려도 같은 세트를 또 더할 수 없다)
 */
const LessonRecordDraftContext = createContext(null);

// 새로 고른 운동의 처음 세트는 회원 일지 작성과 같은 0kg, 0회 세트 하나로 시작해 세트 설정에서 바꾼다 (사용자 지시 12-01, 확정된 것 트레이너연동-16 일부)
const createInitialSets = (createKey) => [{key: createKey(), weight: 0, reps: 0}];

export default function LessonRecordDraftProvider({children}) {
    const [reviews, setReviews] = useState({});
    const [exerciseDrafts, setExerciseDrafts] = useState({});
    const lastKeyRef = useRef(0);

    // 세트 구분 값. 화면 안에서만 쓰고 저장할 때는 보내지 않는다
    const createKey = () => {
        lastKeyRef.current += 1;
        return lastKeyRef.current;
    };

    const changeReview = (lessonId, review) => setReviews(currentReviews => ({...currentReviews, [lessonId]: review}));

    const getJournalExercises = (lessonId) => exerciseDrafts[lessonId] ?? [];

    // 운동 추가 카드: 없으면 맨 뒤에 더하고, 있으면 뺀다
    const toggleJournalExercise = (lessonId, exercise) => {
        const initialSets = createInitialSets(createKey);
        setExerciseDrafts(currentDrafts => {
            const journalExercises = currentDrafts[lessonId] ?? [];
            const nextExercises = journalExercises.some(journalExercise => journalExercise.exercise.id === exercise.id)
                ? journalExercises.filter(journalExercise => journalExercise.exercise.id !== exercise.id)
                : [...journalExercises, {exercise: {id: exercise.id, name: exercise.name, equipment: exercise.equipment}, sets: initialSets}];
            return {...currentDrafts, [lessonId]: nextExercises};
        });
    };

    // 세트 설정: 한 운동의 세트를 바꾼다. updateSets 는 지금 세트 목록을 받아 바꾼 목록을 돌려준다 (−/+ 를 빠르게 이어 눌러도 바로 앞 상태를 기준으로 바꾼다)
    const changeJournalExerciseSets = (lessonId, exerciseId, updateSets) => {
        setExerciseDrafts(currentDrafts => ({
            ...currentDrafts,
            [lessonId]: (currentDrafts[lessonId] ?? []).map(journalExercise => (journalExercise.exercise.id === exerciseId ? {...journalExercise, sets: updateSets(journalExercise.sets)} : journalExercise)),
        }));
    };

    const clearJournalExercises = (lessonId) => setExerciseDrafts(currentDrafts => ({...currentDrafts, [lessonId]: []}));

    return (
        <LessonRecordDraftContext.Provider value={{reviews, changeReview, getJournalExercises, toggleJournalExercise, changeJournalExerciseSets, clearJournalExercises, createKey}}>
            {children}
        </LessonRecordDraftContext.Provider>
    );
}

// 지난 수업 일지 작성 흐름 화면에서 작성 중인 값을 읽고 바꾼다
export function useLessonRecordDraft() {
    return useContext(LessonRecordDraftContext);
}

// 고른 운동과 세트를 운동 추가 요청 값으로 바꾼다 (POST /api/trainer/lessons/{id}/journal/exercises). 배열 순서가 일지에 붙는 순서다
export const toJournalExercisesParams = (journalExercises) => ({
    exercises: journalExercises.map(journalExercise => ({
        exercise_id: journalExercise.exercise.id,
        sets: journalExercise.sets.map(set => ({weight: set.weight, reps: set.reps})),
    })),
});
