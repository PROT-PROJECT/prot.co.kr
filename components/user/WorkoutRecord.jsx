import PtSessionInfo from "@/components/app/PtSessionInfo";
import {patternCardClassName} from "@/components/app/commonClassNames";
import DumbbellIcon from "@/components/user/DumbbellIcon";
import ExerciseCardHead, {exerciseCardPaddingClassName, exerciseNameClassName} from "@/components/user/ExerciseCardHead";
import {formatHourMinutes, formatMonthDayWeekday, formatTime, formatWorkoutWeight} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodyClassName = 'text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

const tableCellClassName = 'py-[6px] text-right first:text-left whitespace-nowrap tabular-nums';

const formatSetRecord = ({weight, reps}) => `${formatWorkoutWeight(weight)} × ${reps}회`;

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

const getSetRows = (routineExercise, recordsByRoutineSetId, removedSetRecords) => [
    ...routineExercise.routine_sets.map(routineSet => ({key: routineSet.id, label: `SET ${routineSet.order}`, target: routineSet, record: recordsByRoutineSetId.get(routineSet.id)})),
    ...removedSetRecords.map(workoutSet => ({key: `removed-${workoutSet.id}`, label: '지운 세트', target: null, record: workoutSet})),
];

const getBestRecord = (records) => {
    const liftedRecords = records.filter(record => record.reps > 0);
    return [...(liftedRecords.length > 0 ? liftedRecords : records)].sort((a, b) => b.weight - a.weight || b.reps - a.reps)[0];
};

const getVolume = ({weight, reps}) => Math.round(weight * reps * 10) / 10;

const isBelowTarget = (target, record) => {
    if (target === null) return false;
    if (target.weight === 0) return record.reps < target.reps;
    return getVolume(record) < getVolume(target);
};

function StatCard({label, value}) {
    return (
        <div className={`px-[10px] py-[12px] text-center ${patternCardClassName}`}>
            <dt className={`font-semibold ${captionClassName} ${secondaryTextClassName}`}>{label}</dt>
            <dd className={`mt-[2px] font-extrabold tabular-nums wrap-anywhere text-[17px] leading-[24px] ${primaryTextClassName}`}>{value}</dd>
        </div>
    );
}

export default function WorkoutRecord({workout}) {
    const routineExercises = workout.routine.routine_exercises;
    const recordsByRoutineSetId = new Map(workout.workout_sets.filter(workoutSet => workoutSet.routine_set_id !== null).map(workoutSet => [workoutSet.routine_set_id, workoutSet]));
    const removedSetRecordsByRoutineExerciseId = getRemovedSetRecordsByRoutineExerciseId(workout);
    const exerciseRows = routineExercises.map(routineExercise => {
        const setRows = getSetRows(routineExercise, recordsByRoutineSetId, removedSetRecordsByRoutineExerciseId.get(routineExercise.id));
        return {routineExercise, setRows, records: setRows.filter(setRow => setRow.record !== undefined).map(setRow => setRow.record)};
    });

    const setCount = exerciseRows.reduce((count, exerciseRow) => count + exerciseRow.setRows.length, 0);
    const records = exerciseRows.flatMap(exerciseRow => exerciseRow.records);
    const remainingSetCount = setCount - records.length;
    const totalVolume = Math.round(records.reduce((volume, record) => volume + getVolume(record), 0) * 10) / 10;

    return (
        <>
            <section className={`mt-[16px] flex items-start p-[15.605px] ${patternCardClassName}`}>
                <DumbbellIcon className="mt-[2.075px]"/>
                <div className="ml-[12px] min-w-0 flex-1">
                    <h2 className={`font-extrabold ${bodyClassName} ${primaryTextClassName}`}>{remainingSetCount === 0 ? '모든 세트를 마쳤어요' : '운동을 끝냈어요'}</h2>
                    <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(workout.started_at)} duration={`${formatTime(workout.started_at)} ~ ${formatTime(workout.ended_at)}`}/>
                    {remainingSetCount > 0 && <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`남은 ${remainingSetCount}세트는 기록하지 않았어요`}</p>}
                </div>
            </section>

            <dl className="mt-[10px] grid grid-cols-3 gap-[8px]">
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
                                                <th scope="row" className={`font-extrabold ${tableCellClassName} ${captionClassName} ${secondaryTextClassName}`}>{setRow.label}</th>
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
