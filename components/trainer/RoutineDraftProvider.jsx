'use client';

import {createContext, useContext, useRef, useState} from "react";
import {RoutineSetType, WeekdayDays} from "@/enums/types";

/*
 * 회원 일지 작성 중인 값. 일지 작성(/routines/new), 운동 추가(/routines/new/exercises), 세트 설정(/routines/new/sets)이 같이 쓴다
 * 세 화면은 다른 주소라 화면을 옮기면 각 화면이 처음 상태로 다시 그려진다. 같은 레이아웃(routines/new/layout.jsx)에 값을 둬서
 * 운동을 추가하러 갔다 돌아와도 일지 정보, 고른 운동과 세트가 남게 한다. 일지 작성 흐름을 벗어나면 값도 사라진다
 * 값은 저장 요청(POST, PATCH /api/trainer/routines, 설계 09 화면별 API 65)으로 바꾸기 쉬운 모양이다
 *   routineInfo: 일지 이름(title), 대상 부위(bodyPart), 난이도(difficulty), 목표 시간 분(targetMinutes, 숫자 글자),
 *     루틴 메모(memo), 반복 요일(repeatWeekdays, Weekday 목록), 시작 알림 켜짐(isStartAlarmOn), 시작 알림 시각(startAlarmTime, HH:MM)
 *   routineExercises: 고른 순서대로의 구성 운동. 운동 하나는 한 번만 고른다 (운동 추가 카드를 다시 누르면 빠진다)
 *     {id(저장된 행 id, 새 행은 null), exercise(id, name, equipment), routineSets, restSeconds, tempo, targetRpe, comment}
 *     routineSets: {key(화면 안 구분 값), id(저장된 세트 id, 새 세트는 null), type, weight, reps}
 *   routine: 수정하는 일지 (저장된 일지의 id, is_draft). 새 일지면 null 이고, 처음 임시저장하면 돌려받은 일지가 된다
 */
const RoutineDraftContext = createContext(null);

// 시작 알림 시각을 정한 적 없을 때의 시각. Figma 수정본 회원 일지 작성(1:12321)의 18:30 이다 (정해야할것 트레이너-21)
const defaultStartAlarmTime = '18:30';

const emptyRoutineInfo = {title: '', bodyPart: '', difficulty: '', targetMinutes: '', memo: '', repeatWeekdays: [], isStartAlarmOn: false, startAlarmTime: defaultStartAlarmTime};

// 새로 고른 운동의 처음 세트는 Figma 에 없어 0kg, 0회 본세트 하나로 시작해 세트 설정에서 바꾼다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-16 일부)
const createInitialSets = (createKey) => [{key: createKey(), id: null, type: RoutineSetType.MAIN, weight: 0, reps: 0}];

export default function RoutineDraftProvider({children}) {
    const [routine, setRoutine] = useState(null);
    const [routineInfo, setRoutineInfo] = useState(emptyRoutineInfo);
    const [routineExercises, setRoutineExercises] = useState([]);
    const lastKeyRef = useRef(0);

    // 세트 구분 값. 화면 안에서만 쓰고 저장할 때는 보내지 않는다
    const createKey = () => {
        lastKeyRef.current += 1;
        return lastKeyRef.current;
    };

    const changeRoutineInfo = (fieldName, value) => setRoutineInfo(currentInfo => ({...currentInfo, [fieldName]: value}));

    // 운동 추가 카드: 없으면 맨 뒤에 더하고, 있으면 뺀다
    const toggleExercise = (exercise) => {
        const initialSets = createInitialSets(createKey);
        setRoutineExercises(currentExercises => (currentExercises.some(routineExercise => routineExercise.exercise.id === exercise.id)
            ? currentExercises.filter(routineExercise => routineExercise.exercise.id !== exercise.id)
            : [...currentExercises, {id: null, exercise: {id: exercise.id, name: exercise.name, equipment: exercise.equipment}, routineSets: initialSets, restSeconds: null, tempo: null, targetRpe: null, comment: ''}]));
    };

    // 세트 설정: 한 운동의 세트, 코멘트를 바꾼다. changes 는 바꿀 값이나, 지금 운동 값을 받아 바꿀 값을 돌려주는 함수다
    // −/+ 를 빠르게 이어 누를 때 앞 변경을 덮어쓰지 않게 함수로 넘기면 바로 앞 상태를 기준으로 바꾼다
    const changeRoutineExercise = (exerciseId, changes) => {
        setRoutineExercises(currentExercises => currentExercises.map(routineExercise => {
            if (routineExercise.exercise.id !== exerciseId) return routineExercise;
            return {...routineExercise, ...(typeof changes === 'function' ? changes(routineExercise) : changes)};
        }));
    };

    // 일지 작성: 구성 운동 순서를 옮긴다
    const moveRoutineExercise = (fromIndex, toIndex) => {
        setRoutineExercises(currentExercises => {
            const movedExercises = [...currentExercises];
            const [movedExercise] = movedExercises.splice(fromIndex, 1);
            movedExercises.splice(toIndex, 0, movedExercise);
            return movedExercises;
        });
    };

    // 수정할 일지, 또는 저장하고 돌려받은 일지(GET, POST, PATCH 응답의 RoutineResource)로 작성 중인 값을 채운다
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

// 일지 작성 흐름 화면에서 작성 중인 값을 읽고 바꾼다
export function useRoutineDraft() {
    return useContext(RoutineDraftContext);
}

// 작성 중인 값을 저장 요청 값으로 바꾼다. isDraft: 임시저장이면 true
// 임시저장은 일지 이름만 있으면 되고 빈 칸은 null 로 보낸다. 운동과 세트는 배열 순서가 저장 순서다. 저장된 행은 id 를 같이 보내 고친다
// 요청이 폼(FormData)으로 바뀌어 빈 배열은 빠지므로, 구성 운동이 없으면 빈 값(null)으로 보낸다 (서버가 빈 목록으로 받는다, 정해야할것 09-J). 반복 요일도 같다
// 반복 요일은 고른 순서가 아니라 월 ~ 일 순서로 보낸다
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
