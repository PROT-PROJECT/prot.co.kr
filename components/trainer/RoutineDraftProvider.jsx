'use client';

import {createContext, useContext, useRef, useState} from "react";
import {RoutineSetType, WeekdayDays} from "@/enums/types";

const RoutineDraftContext = createContext(null);

const defaultStartAlarmTime = '18:30';

const emptyRoutineInfo = {title: '', bodyPart: '', difficulty: '', targetMinutes: '', memo: '', repeatWeekdays: [], isStartAlarmOn: false, startAlarmTime: defaultStartAlarmTime};

const createInitialSets = (createKey) => [{key: createKey(), id: null, type: RoutineSetType.MAIN, weight: 0, reps: 0}];

export default function RoutineDraftProvider({children}) {
    const [routine, setRoutine] = useState(null);
    const [routineInfo, setRoutineInfo] = useState(emptyRoutineInfo);
    const [routineExercises, setRoutineExercises] = useState([]);
    const lastKeyRef = useRef(0);

    const createKey = () => {
        lastKeyRef.current += 1;
        return lastKeyRef.current;
    };

    const changeRoutineInfo = (fieldName, value) => setRoutineInfo(currentInfo => ({...currentInfo, [fieldName]: value}));

    const toggleExercise = (exercise) => {
        const initialSets = createInitialSets(createKey);
        setRoutineExercises(currentExercises => (currentExercises.some(routineExercise => routineExercise.exercise.id === exercise.id)
            ? currentExercises.filter(routineExercise => routineExercise.exercise.id !== exercise.id)
            : [...currentExercises, {id: null, exercise: {id: exercise.id, name: exercise.name, equipment: exercise.equipment}, routineSets: initialSets, restSeconds: null, tempo: null, targetRpe: null, comment: ''}]));
    };

    const changeRoutineExercise = (exerciseId, changes) => {
        setRoutineExercises(currentExercises => currentExercises.map(routineExercise => {
            if (routineExercise.exercise.id !== exerciseId) return routineExercise;
            return {...routineExercise, ...(typeof changes === 'function' ? changes(routineExercise) : changes)};
        }));
    };

    const moveRoutineExercise = (fromIndex, toIndex) => {
        setRoutineExercises(currentExercises => {
            const movedExercises = [...currentExercises];
            const [movedExercise] = movedExercises.splice(fromIndex, 1);
            movedExercises.splice(toIndex, 0, movedExercise);
            return movedExercises;
        });
    };

    const loadRoutine = (savedRoutine) => {
        setRoutine({id: savedRoutine.id, is_draft: savedRoutine.is_draft});
        setRoutineInfo({
            title: savedRoutine.title,
            bodyPart: savedRoutine.body_part ?? '',
            difficulty: savedRoutine.difficulty ?? '',
            targetMinutes: savedRoutine.target_minutes === null ? '' : String(savedRoutine.target_minutes),
            memo: savedRoutine.memo ?? '',
            repeatWeekdays: savedRoutine.repeat_weekdays,
            isStartAlarmOn: savedRoutine.is_start_alarm_on === 1,
            startAlarmTime: savedRoutine.start_alarm_time ?? defaultStartAlarmTime,
        });
        setRoutineExercises(savedRoutine.routine_exercises.map(routineExercise => ({
            id: routineExercise.id,
            exercise: {id: routineExercise.exercise.id, name: routineExercise.exercise.name, equipment: routineExercise.exercise.equipment},
            routineSets: routineExercise.routine_sets.map(routineSet => ({key: createKey(), id: routineSet.id, type: routineSet.type, weight: routineSet.weight, reps: routineSet.reps})),
            restSeconds: routineExercise.rest_seconds,
            tempo: routineExercise.tempo,
            targetRpe: routineExercise.target_rpe,
            comment: routineExercise.comment ?? '',
        })));
    };

    return (
        <RoutineDraftContext.Provider value={{routine, routineInfo, changeRoutineInfo, routineExercises, toggleExercise, changeRoutineExercise, moveRoutineExercise, loadRoutine, createKey}}>
            {children}
        </RoutineDraftContext.Provider>
    );
}

export function useRoutineDraft() {
    return useContext(RoutineDraftContext);
}

export const toRoutineParams = (routineInfo, routineExercises, isDraft) => ({
    is_draft: isDraft ? 1 : 0,
    title: routineInfo.title.trim(),
    body_part: routineInfo.bodyPart || null,
    difficulty: routineInfo.difficulty || null,
    target_minutes: routineInfo.targetMinutes === '' ? null : Number(routineInfo.targetMinutes),
    memo: routineInfo.memo.trim() || null,
    repeat_weekdays: routineInfo.repeatWeekdays.length === 0 ? null : WeekdayDays.filter(weekday => routineInfo.repeatWeekdays.includes(weekday)),
    is_start_alarm_on: routineInfo.isStartAlarmOn ? 1 : 0,
    start_alarm_time: routineInfo.startAlarmTime,
    routine_exercises: routineExercises.length === 0 ? null : routineExercises.map(routineExercise => ({
        id: routineExercise.id,
        exercise_id: routineExercise.exercise.id,
        rest_seconds: routineExercise.restSeconds,
        tempo: routineExercise.tempo,
        target_rpe: routineExercise.targetRpe,
        comment: routineExercise.comment.trim() || null,
        routine_sets: routineExercise.routineSets.map(routineSet => ({id: routineSet.id, type: routineSet.type, weight: routineSet.weight, reps: routineSet.reps})),
    })),
});
