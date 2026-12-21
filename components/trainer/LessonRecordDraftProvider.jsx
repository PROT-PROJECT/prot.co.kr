'use client';

import {createContext, useContext, useRef, useState} from "react";

const LessonRecordDraftContext = createContext(null);

const createInitialSets = (createKey) => [{key: createKey(), weight: 0, reps: 0}];

export default function LessonRecordDraftProvider({children}) {
    const [reviews, setReviews] = useState({});
    const [exerciseDrafts, setExerciseDrafts] = useState({});
    const lastKeyRef = useRef(0);

    const createKey = () => {
        lastKeyRef.current += 1;
        return lastKeyRef.current;
    };

    const changeReview = (lessonId, review) => setReviews(currentReviews => ({...currentReviews, [lessonId]: review}));

    const getJournalExercises = (lessonId) => exerciseDrafts[lessonId] ?? [];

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

export function useLessonRecordDraft() {
    return useContext(LessonRecordDraftContext);
}

export const toJournalExercisesParams = (journalExercises) => ({
    exercises: journalExercises.map(journalExercise => ({
        exercise_id: journalExercise.exercise.id,
        sets: journalExercise.sets.map(set => ({weight: set.weight, reps: set.reps})),
    })),
});
