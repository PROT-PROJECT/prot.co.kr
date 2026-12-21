'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import {bottomFadeClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, cardClassName, headerTitleClassName, previousButtonClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useDragScroll from "@/hooks/useDragScroll";

const weightStep = 5;
const repsStep = 2;

const stepRules = {
    weight: {step: weightStep, max: 999.9},
    reps: {step: repsStep, max: 999},
};

const setRowClassName = 'flex h-[51.71px] items-center gap-[4px]';

const tabClassName = 'flex h-[37px] flex-none cursor-pointer items-center gap-[6px] rounded-[12px] border pr-[35.43px] pl-[11.571px] whitespace-nowrap';

const selectedTabClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherTabClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const stepperClassName = 'flex h-[44px] min-w-0 flex-[1_0_0] items-center rounded-[8px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-background-secondary)]';

const setNumberClassName = `flex size-[22px] items-center justify-center rounded-[11px] bg-[var(--prot-color-surface-canvas)] font-bold ${captionClassName} ${primaryTextClassName} dark:bg-[var(--prot-dark-background-secondary)]`;

const setCellClassName = 'relative flex w-[40px] flex-none flex-col items-center justify-center';

const setTypeButtonClassName = `${setCellClassName} cursor-pointer touch-manipulation self-stretch touch-target`;

const stepButtonClassName = 'flex size-[44px] flex-none cursor-pointer touch-manipulation items-center justify-center select-none';

const saveButtonClassName = `flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999] ${labelClassName}`;

const roundToTenth = (value) => Math.round(value * 10) / 10;

const decrease = (value, step) => Math.max(0, roundToTenth(value - step));

const increase = (value, step, max) => Math.min(max, roundToTenth(value + step));

export function ExerciseSetScreen({fallbackHref, previousHref, onSave, isSaveDisabled = false, children}) {
    return (
        <div className="pb-[110px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[11px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[1px]"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>세트 설정</h1>
            </header>

            <main className="px-[20px]">
                {children}
            </main>

            <div className={`flex items-start gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <Link href={previousHref} replace className={previousButtonClassName}>이전으로</Link>
                <button type="button" onClick={onSave} disabled={isSaveDisabled} className={saveButtonClassName}>저장하기</button>
            </div>
        </div>
    );
}

function Stepper({label, value, unit, onStep}) {
    return (
        <div className={stepperClassName}>
            <button type="button" onClick={() => onStep(-1)} aria-label={`${label} 줄이기`} className={stepButtonClassName}>
                <ThemeImg className="max-w-none flex-none" src="/images/app-workout/icon_minus.svg" darkSrc="/images/app-workout/icon_minus_dark.svg" width={13.8} height={1.8} alt=""/>
            </button>
            <span className="flex min-w-0 flex-[1_0_0] items-center justify-center gap-[2px] whitespace-nowrap">
                <span className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</span>
                {unit && <span className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{unit}</span>}
            </span>
            <button type="button" onClick={() => onStep(1)} aria-label={`${label} 늘리기`} className={stepButtonClassName}>
                <ThemeImg className="max-w-none flex-none" src="/images/app-workout/icon_plus.svg" darkSrc="/images/app-workout/icon_plus_dark.svg" width={13.8} height={13.8} alt=""/>
            </button>
        </div>
    );
}

export function ExerciseTabs({exercises, selectedExerciseId, onSelect}) {
    const dragScrollRef = useDragScroll();

    return (
        <div ref={dragScrollRef} role="group" aria-label="운동" className="-mx-[20px] mt-[26px] flex gap-[8px] overflow-x-auto px-[20px] scrollbar-hidden">
            {exercises.map((exercise, index) => {
                const isSelected = exercise.id === selectedExerciseId;
                return (
                    <button key={exercise.id} type="button" aria-pressed={isSelected} onClick={() => onSelect(exercise.id)} className={`${tabClassName} ${isSelected ? selectedTabClassName : otherTabClassName}`}>
                        <span className={`flex size-[16px] flex-none items-center justify-center rounded-[16px] font-extrabold ${captionClassName} ${isSelected ? 'bg-[rgba(0,0,0,0.08)] dark:bg-[var(--prot-dark-surface-elevated)]' : 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]'}`}>{index + 1}</span>
                        <span className={`font-bold ${bodySmallClassName}`}>{exercise.name}</span>
                    </button>
                );
            })}
        </div>
    );
}

export function ExerciseSetTable({exerciseName, sets, onChangeSets, createSet, setTypes}) {
    const stepSet = (setKey, fieldName, direction) => onChangeSets(currentSets => currentSets.map(set => {
        if (set.key !== setKey) return set;
        const {step, max} = stepRules[fieldName];
        return {...set, [fieldName]: direction < 0 ? decrease(set[fieldName], step) : increase(set[fieldName], step, max)};
    }));

    const removeSet = (setKey) => onChangeSets(currentSets => currentSets.filter(set => set.key !== setKey));

    const changeSetType = (setKey) => onChangeSets(currentSets => currentSets.map(set => {
        if (set.key !== setKey) return set;
        const typeIndex = setTypes.findIndex(setType => setType.value === set.type);
        return {...set, type: setTypes[(typeIndex + 1) % setTypes.length].value};
    }));

    const addSet = () => onChangeSets(currentSets => [...currentSets, createSet(currentSets[currentSets.length - 1])]);

    return (
        <section aria-label={`${exerciseName} 세트`} className={`mt-[12px] pt-[7px] pb-[15.72px] ${cardClassName}`}>
            <div className={`flex items-center gap-[4px] px-[5.57px] font-bold ${captionClassName} ${secondaryTextClassName}`}>
                <span className="w-[40px] flex-none text-center font-medium">세트</span>
                <span className="min-w-0 flex-[1_0_0] text-center whitespace-nowrap">무게 (kg)</span>
                <span className="min-w-0 flex-[1_0_0] text-center">횟수</span>
                <span className="w-[24px] flex-none"/>
            </div>
            <ul className="mt-[0.86px] px-[5.57px]">
                {sets.map((set, index) => {
                    const setNumber = index + 1;
                    const setTypeLabel = setTypes === undefined ? null : setTypes.find(setType => setType.value === set.type).label;
                    return (
                        <li key={set.key} className={setRowClassName}>
                            {setTypes === undefined ? (
                                <span className={setCellClassName}>
                                    <span className={setNumberClassName}>{setNumber}</span>
                                </span>
                            ) : (
                                <button type="button" onClick={() => changeSetType(set.key)} aria-label={`${setNumber}세트 ${setTypeLabel}, 누르면 분류가 바뀝니다`} className={setTypeButtonClassName}>
                                    <span className={setNumberClassName}>{setNumber}</span>
                                    <span className={`max-w-full truncate font-medium ${captionClassName} ${secondaryTextClassName}`}>{setTypeLabel}</span>
                                </button>
                            )}
                            <Stepper label={`${setNumber}세트 무게`} value={set.weight} onStep={direction => stepSet(set.key, 'weight', direction)}/>
                            <Stepper label={`${setNumber}세트 횟수`} value={set.reps} unit="회" onStep={direction => stepSet(set.key, 'reps', direction)}/>
                            {sets.length > 1 ? (
                                <button type="button" onClick={() => removeSet(set.key)} aria-label={`${setNumber}세트 지우기`} className="flex h-[44px] w-[24px] flex-none cursor-pointer items-center justify-center">
                                    <ThemeImg className="flex-none" src="/images/trainer-routines/icon_minus.svg" darkSrc="/images/trainer-routines/icon_minus_dark.svg" width={14} height={14} alt=""/>
                                </button>
                            ) : <span className="w-[24px] flex-none"/>}
                        </li>
                    );
                })}
            </ul>
            <button type="button" onClick={addSet} className={`relative mx-auto mt-[11.86px] block cursor-pointer before:absolute before:-inset-x-[8px] before:-inset-y-[12px] font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${bodySmallClassName}`}>+ 세트 추가</button>
        </section>
    );
}
