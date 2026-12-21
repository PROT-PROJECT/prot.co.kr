'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import {labelClassName} from "@/components/app/commonClassNames";
import AppSelect from "@/components/app/AppSelect";
import {ExerciseSetScreen, ExerciseSetTable, ExerciseTabs} from "@/components/trainer/ExerciseSetTable";
import {useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";
import {bodySmallClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import {FormatRoutineSetType, RoutineSetType} from "@/enums/types";
import {toSelectOptions} from "@/lib/util/utils";

const routineSetTypes = toSelectOptions(Object.values(RoutineSetType), FormatRoutineSetType);

const commentMaxLength = 300;

const tempoMaxLength = 30;

const restSecondOptions = Array.from({length: 20}, (_, index) => (index + 1) * 30);

const emptyIntervalLabel = '없음';

const formatRestSeconds = (restSeconds) => `${restSeconds}초`;

const formatTargetRpe = (targetRpe) => `${targetRpe} / 10`;

const emptyIntervalOption = {value: null, label: emptyIntervalLabel};

const targetRpeOptions = [emptyIntervalOption, ...Array.from({length: 10}, (_, index) => ({value: index + 1, label: formatTargetRpe(index + 1)}))];

const getRestSecondOptions = (restSeconds) => {
    const seconds = restSeconds === null || restSecondOptions.includes(restSeconds)
        ? restSecondOptions
        : [...restSecondOptions, restSeconds].sort((first, second) => first - second);
    return [emptyIntervalOption, ...seconds.map(second => ({value: second, label: formatRestSeconds(second)}))];
};

const intervalRowClassName = `relative flex w-full cursor-pointer items-center gap-[12px] text-left font-semibold ${bodySmallClassName}`;

const borderedIntervalRowClassName = 'border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[15px] py-[13px] dark:border-[var(--prot-dark-surface-selected)]';

const intervalLabelClassName = `w-[72px] flex-none ${secondaryTextClassName}`;

const intervalValueClassName = `min-w-0 flex-1 wrap-anywhere ${primaryTextClassName}`;

const accordionButtonClassName = 'flex h-[51px] w-full cursor-pointer items-center justify-between gap-[12px] rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[13px] text-left dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

function AccordionArrow({isOpen}) {
    return (
        <span className="flex h-[4.5px] w-[9px] flex-none items-center justify-center">
            <ThemeImg className={`max-w-none flex-none ${isOpen ? '-rotate-90' : 'rotate-90'}`} src="/images/trainer-lessons/icon_chevron.svg" darkSrc="/images/trainer-lessons/icon_chevron_dark.svg" width={6.15} height={10.65} alt=""/>
        </span>
    );
}

export default function RoutineSetForm({centerUserId}) {
    const {routineExercises, changeRoutineExercise, createKey} = useRoutineDraft();
    const [selectedExerciseId, setSelectedExerciseId] = useState(routineExercises.length > 0 ? routineExercises[0].exercise.id : null);
    const [isIntervalOpen, setIsIntervalOpen] = useState(false);
    const [isCommentOpen, setIsCommentOpen] = useState(true);
    const formHref = `/trainer/users/${centerUserId}/routines/new`;
    const goBackToRoutineForm = useGoBack(formHref);
    const selectedExercise = routineExercises.find(routineExercise => routineExercise.exercise.id === selectedExerciseId);

    return (
        <ExerciseSetScreen fallbackHref={formHref} previousHref={`${formHref}/exercises`} onSave={goBackToRoutineForm}>
            {selectedExercise === undefined ? (
                <EmptyNotice className="mt-[26px] text-center">고른 운동이 없어요</EmptyNotice>
            ) : (
                <ExerciseSetFields
                    routineExercises={routineExercises}
                    routineExercise={selectedExercise}
                    onSelectExercise={setSelectedExerciseId}
                    onChange={changes => changeRoutineExercise(selectedExercise.exercise.id, changes)}
                    createKey={createKey}
                    isIntervalOpen={isIntervalOpen}
                    onToggleInterval={() => setIsIntervalOpen(isOpen => !isOpen)}
                    isCommentOpen={isCommentOpen}
                    onToggleComment={() => setIsCommentOpen(isOpen => !isOpen)}
                />
            )}
        </ExerciseSetScreen>
    );
}

function ExerciseSetFields({routineExercises, routineExercise, onSelectExercise, onChange, createKey, isIntervalOpen, onToggleInterval, isCommentOpen, onToggleComment}) {
    const {exercise, routineSets, restSeconds, tempo, targetRpe, comment} = routineExercise;

    return (
        <>
            <ExerciseTabs exercises={routineExercises.map(tabExercise => tabExercise.exercise)} selectedExerciseId={exercise.id} onSelect={onSelectExercise}/>

            <ExerciseSetTable
                exerciseName={exercise.name}
                sets={routineSets}
                onChangeSets={updateSets => onChange(current => ({routineSets: updateSets(current.routineSets)}))}
                createSet={lastSet => ({key: createKey(), id: null, type: RoutineSetType.MAIN, weight: lastSet.weight, reps: lastSet.reps})}
                setTypes={routineSetTypes}
            />

            <section className="mt-[32px]">
                <button type="button" aria-expanded={isIntervalOpen} onClick={onToggleInterval} className={accordionButtonClassName}>
                    <span className={`font-bold ${labelClassName} ${primaryTextClassName}`}>세트 간 설정 (선택)</span>
                    <AccordionArrow isOpen={isIntervalOpen}/>
                </button>
                {isIntervalOpen && (
                    <div className="mt-[4px] min-h-[147.143px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                        <AppSelect title="휴식" value={restSeconds} options={getRestSecondOptions(restSeconds)} onChange={nextRestSeconds => onChange({restSeconds: nextRestSeconds})} className={`${intervalRowClassName} ${borderedIntervalRowClassName}`}>
                            <span className={intervalLabelClassName}>휴식</span>
                            <span className={intervalValueClassName}>{restSeconds === null ? emptyIntervalLabel : formatRestSeconds(restSeconds)}</span>
                        </AppSelect>
                        <label className={`${intervalRowClassName} ${borderedIntervalRowClassName}`}>
                            <span className={intervalLabelClassName}>템포</span>
                            <input
                                type="text"
                                aria-label="템포"
                                value={tempo ?? ''}
                                maxLength={tempoMaxLength}
                                placeholder={emptyIntervalLabel}
                                onChange={event => onChange({tempo: event.target.value === '' ? null : event.target.value})}
                                className={`min-w-0 flex-1 bg-transparent font-semibold outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-primary)]`}
                            />
                        </label>
                        <AppSelect title="목표 RPE" value={targetRpe} options={targetRpeOptions} onChange={nextTargetRpe => onChange({targetRpe: nextTargetRpe})} className={`${intervalRowClassName} px-[16px] py-[14px]`}>
                            <span className={intervalLabelClassName}>목표 RPE</span>
                            <span className={intervalValueClassName}>{targetRpe === null ? emptyIntervalLabel : formatTargetRpe(targetRpe)}</span>
                        </AppSelect>
                    </div>
                )}
            </section>

            <section className="mt-[32px]">
                <button type="button" aria-expanded={isCommentOpen} onClick={onToggleComment} className={accordionButtonClassName}>
                    <span className={`font-bold ${labelClassName} ${primaryTextClassName}`}>운동별 코멘트</span>
                    <AccordionArrow isOpen={isCommentOpen}/>
                </button>
                {isCommentOpen && (
                    <textarea
                        aria-label={`${exercise.name} 코멘트`}
                        name="comment"
                        maxLength={commentMaxLength}
                        value={comment}
                        onChange={event => onChange({comment: event.target.value})}
                        className={`mt-[4px] block h-[70.54px] w-full resize-none px-[13.571px] pt-[12.97px] pb-[13.57px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} ${cardClassName}`}
                    />
                )}
            </section>
        </>
    );
}
