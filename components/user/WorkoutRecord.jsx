import PtSessionInfo from "@/components/app/PtSessionInfo";
import {patternCardClassName} from "@/components/app/commonClassNames";
import DumbbellIcon from "@/components/user/DumbbellIcon";
import ExerciseCardHead, {exerciseCardPaddingClassName, exerciseNameClassName} from "@/components/user/ExerciseCardHead";
import {formatHourMinutes, formatMonthDayWeekday, formatTime, formatWorkoutWeight} from "@/lib/util/utils";

// 끝난 운동의 기록 (사용자 지시 11-24 시안 C, 정해야할것 연동-21). 홈 운동 카드 '운동 완료' 의 [기록 보기] 와 끝난 운동의 루틴 진행 주소에서 보인다
// Figma 에 끝난 운동 시안이 없어서 회원앱 수업일지확인(1:6274)의 카드 모양(PROT / Card / Patterns), 아령 아이콘, 날짜 줄(PtSessionInfo), 섹션 제목을 따른다
// 위에서부터 요약 카드(끝낸 방식, 날짜, 운동한 시각), 숫자 칸 셋(운동 시간, 마친 세트, 총 볼륨), 운동마다 세트별 '목표' 와 '실제' 표다
// 값은 GET /api/workouts/{id} 그대로다: 시작, 끝 시각, 운동 시간(elapsed_seconds, 멈춘 시간을 뺐다), 루틴의 운동과 세트(목표), 세트마다 남긴 실제 무게와 횟수(workout_sets)
// 세트는 지금 루틴의 세트로 센다. 기록이 없는 세트는 '기록 없음' 으로 흐리게 그린다
//   [운동 종료] 로 일찍 끝내 남긴 세트와, 운동이 끝난 뒤 트레이너가 루틴에 더한 세트가 여기에 들어간다. 끝날 때의 루틴을 따로 남기지 않아 둘을 나누지 못한다
// 트레이너가 기록을 남긴 뒤 루틴에서 지운 세트의 기록(routine_set_id 가 비었다)은 같은 운동의 첫 카드 아래에 '지운 세트' 로 그리고 마친 세트와 총 볼륨에도 센다
//   목표는 세트와 함께 지워져 '없음' 이다. 운동까지 지웠으면 기록에 운동 이름이 없어(WorkoutSetResource 는 exercise_id 만 준다) 그리지도 세지도 않는다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodyClassName = 'text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

// 표 칸 줄. 세트 칸만 왼쪽, 목표와 실제는 오른쪽에 붙인다
const tableCellClassName = 'py-[6px] text-right first:text-left whitespace-nowrap tabular-nums';

const formatSetRecord = ({weight, reps}) => `${formatWorkoutWeight(weight)} × ${reps}회`;

// 운동 카드마다 그릴 '지운 세트' 기록. 같은 운동이 루틴에 두 번 있어도 첫 카드에만 붙여 한 번만 그린다
const getRemovedSetRecordsByRoutineExerciseId = (workout) => {
    const removedSetRecords = workout.workout_sets.filter(workoutSet => workoutSet.routine_set_id === null);
    const firstRoutineExerciseIdByExerciseId = new Map();
    workout.routine.routine_exercises.forEach(routineExercise => {
        if (!firstRoutineExerciseIdByExerciseId.has(routineExercise.exercise.id)) firstRoutineExerciseIdByExerciseId.set(routineExercise.exercise.id, routineExercise.id);
    });

    return new Map(workout.routine.routine_exercises.map(routineExercise => [
        routineExercise.id,
        firstRoutineExerciseIdByExerciseId.get(routineExercise.exercise.id) === routineExercise.id
            ? removedSetRecords.filter(workoutSet => workoutSet.exercise_id === routineExercise.exercise.id)
            : [],
    ]));
};

// 운동 카드의 표 줄 {key, label: 줄 이름, target: 목표 세트(지운 세트면 null), record: 실제 기록(없으면 undefined)}
const getSetRows = (routineExercise, recordsByRoutineSetId, removedSetRecords) => [
    ...routineExercise.routine_sets.map(routineSet => ({key: routineSet.id, label: `SET ${routineSet.order}`, target: routineSet, record: recordsByRoutineSetId.get(routineSet.id)})),
    ...removedSetRecords.map(workoutSet => ({key: `removed-${workoutSet.id}`, label: '지운 세트', target: null, record: workoutSet, name: workoutSet.exercise_name === routineExercise.exercise.name ? null : workoutSet.exercise_name})),
];

// 가장 무거운 기록, 같으면 횟수가 많은 기록 ('최고 90kg × 2회'). 0회 기록(들지 못한 세트)은 다른 기록이 있으면 고르지 않는다. 기록이 없으면 undefined
const getBestRecord = (records) => {
    const liftedRecords = records.filter(record => record.reps > 0);
    return [...(liftedRecords.length > 0 ? liftedRecords : records)].sort((a, b) => b.weight - a.weight || b.reps - a.reps)[0];
};

// 세트 볼륨(무게 × 횟수). 무게가 소수 한 자리까지라 곱한 값의 소수 오차(1.1 × 3 = 3.3000000000000003)를 한 자리로 맞춘다
const getVolume = ({weight, reps}) => Math.round(weight * reps * 10) / 10;

// 목표보다 적게 했는지. 실제 칸을 진한 빨강으로 그린다 (지운 세트는 목표가 없어 비교하지 않는다)
// 목표가 맨몸(0kg)이면 볼륨이 늘 0 이라 횟수로 비교하고, 아니면 볼륨으로 비교한다 (더 무겁게 적게 한 90kg × 2회도 80kg × 6회 목표보다 적다)
const isBelowTarget = (target, record) => {
    if (target === null) return false;
    if (target.weight === 0) return record.reps < target.reps;
    return getVolume(record) < getVolume(target);
};

// 숫자 칸 하나 (운동 시간, 마친 세트, 총 볼륨)
function StatCard({label, value}) {
    return (
        <div className={`px-[10px] py-[12px] text-center ${patternCardClassName}`}>
            <dt className={`font-semibold ${captionClassName} ${secondaryTextClassName}`}>{label}</dt>
            {/* 좁은 화면에서 '1시간 30분', '24,567.5kg' 처럼 긴 값은 칸 안에서 줄을 바꾼다 */}
            <dd className={`mt-[2px] font-extrabold tabular-nums wrap-anywhere text-[17px] leading-[24px] ${primaryTextClassName}`}>{value}</dd>
        </div>
    );
}

// workout: 끝난 운동의 진행 상황 (ended_at 이 있다)
export default function WorkoutRecord({workout}) {
    const routineExercises = workout.routine.routine_exercises;
    const recordsByRoutineSetId = new Map(workout.workout_sets.filter(workoutSet => workoutSet.routine_set_id !== null).map(workoutSet => [workoutSet.routine_set_id, workoutSet]));
    const removedSetRecordsByRoutineExerciseId = getRemovedSetRecordsByRoutineExerciseId(workout);
    const exerciseRows = routineExercises.map(routineExercise => {
        const setRows = getSetRows(routineExercise, recordsByRoutineSetId, removedSetRecordsByRoutineExerciseId.get(routineExercise.id));
        return {routineExercise, setRows, records: setRows.filter(setRow => setRow.record !== undefined).map(setRow => setRow.record)};
    });

    // 화면에 그리는 세트 줄로 센다: 지금 루틴의 세트와 그 아래 '지운 세트' 기록
    const setCount = exerciseRows.reduce((count, exerciseRow) => count + exerciseRow.setRows.length, 0);
    const records = exerciseRows.flatMap(exerciseRow => exerciseRow.records);
    const remainingSetCount = setCount - records.length;
    // 총 볼륨은 기록한 세트의 무게 × 횟수 합이다 (수업일지의 '총 N kg' 과 같은 셈)
    const totalVolume = Math.round(records.reduce((volume, record) => volume + getVolume(record), 0) * 10) / 10;

    return (
        <>
            {/* 요약 카드. 수업일지확인의 트레이너 카드 자리와 같은 모양이다 */}
            <section className={`mt-[16px] flex items-start p-[15.605px] ${patternCardClassName}`}>
                <DumbbellIcon className="mt-[2.075px]"/>
                <div className="ml-[12px] min-w-0 flex-1">
                    <h2 className={`font-extrabold ${bodyClassName} ${primaryTextClassName}`}>{remainingSetCount === 0 ? '모든 세트를 마쳤어요' : '운동을 끝냈어요'}</h2>
                    {/* 시계 자리는 시작부터 끝까지의 시각이다 (멈춘 시간이 들어 있다. 아래 운동 시간은 멈춘 시간을 뺐다) */}
                    <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(workout.started_at)} duration={`${formatTime(workout.started_at)} ~ ${formatTime(workout.ended_at)}`}/>
                    {remainingSetCount > 0 && <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`남은 ${remainingSetCount}세트는 기록하지 않았어요`}</p>}
                </div>
            </section>

            <dl className="mt-[10px] grid grid-cols-3 gap-[8px]">
                {/* 운동 시간은 멈춘 시간을 뺀 분이다 (1분이 안 되면 0분) */}
                <StatCard label="운동 시간" value={formatHourMinutes(Math.floor(workout.elapsed_seconds / 60))}/>
                <StatCard label="마친 세트" value={`${records.length} / ${setCount}`}/>
                <StatCard label="총 볼륨" value={`${totalVolume.toLocaleString()}kg`}/>
            </dl>

            <section className="mt-[20.995px]">
                <div className="flex items-start justify-between gap-[12px]">
                    <h2 className={sectionTitleClassName}>운동 기록</h2>
                    <span className={`mt-[6.712px] font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{`운동 ${routineExercises.length}개`}</span>
                </div>

                <ul className="mt-[13.454px] flex flex-col gap-[7.706px]">
                    {exerciseRows.map(({routineExercise, setRows, records: exerciseRecords}) => {
                        const bestRecord = getBestRecord(exerciseRecords);

                        return (
                            <li key={routineExercise.id} className={`${exerciseCardPaddingClassName} pb-[12px] ${patternCardClassName}`}>
                                <ExerciseCardHead>
                                    <h3 className={exerciseNameClassName}>{routineExercise.exercise.name}</h3>
                                    <p className={`mt-[1.227px] font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{bestRecord === undefined ? '기록 없음' : `최고 ${formatSetRecord(bestRecord)}`}</p>
                                </ExerciseCardHead>

                                <table className={`mt-[10px] w-full border-collapse ${bodySmallClassName}`}>
                                    <thead>
                                        <tr className={`border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] font-bold dark:border-[var(--prot-dark-border-default)] ${captionClassName} ${tertiaryTextClassName}`}>
                                            <th scope="col" className={tableCellClassName}>세트</th>
                                            <th scope="col" className={tableCellClassName}>목표</th>
                                            <th scope="col" className={tableCellClassName}>실제</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {setRows.map(setRow => (
                                            <tr key={setRow.key} className="border-b-[0.571px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-7)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                                                <th scope="row" className={`font-extrabold ${tableCellClassName} ${captionClassName} ${secondaryTextClassName}`}>
                                                    {setRow.label}
                                                    {/* 뺐다가 다시 담은 운동은 카드 이름이 바뀌었을 수 있어 기록한 때의 이름을 함께 둔다 */}
                                                    {setRow.name && <span className="block font-normal whitespace-normal break-keep">{setRow.name}</span>}
                                                </th>
                                                <td className={`font-normal ${tableCellClassName} ${tertiaryTextClassName}`}>{setRow.target === null ? '없음' : formatSetRecord(setRow.target)}</td>
                                                {setRow.record === undefined ? (
                                                    <td className={`font-normal ${tableCellClassName} ${tertiaryTextClassName}`}>기록 없음</td>
                                                ) : (
                                                    <td className={`font-bold ${tableCellClassName} ${isBelowTarget(setRow.target, setRow.record) ? 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]' : primaryTextClassName}`}>{formatSetRecord(setRow.record)}</td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </>
    );
}
