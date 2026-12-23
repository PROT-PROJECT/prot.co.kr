// 끝낸 운동의 기록 화면. 루틴 없이 했거나 부위, 유형을 아직 안 남긴 운동은 운동 기록, 나머지는 루틴 기록
export const getWorkoutRecordPath = ({id, routine_id, has_types}) => (routine_id === null || has_types === 0
    ? `/workout/record?workout_id=${id}`
    : `/routine/workout?workout_id=${id}`);
