'use client';

import {useEffect, useRef} from "react";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {formatWorkoutWeight} from "@/lib/util/utils";

const weightStep = 5;
const repsStep = 2;

const maxWeight = 999.9;
const maxReps = 999;

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const cardClassName = 'flex flex-col gap-[6px] rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] pt-[15px] pb-[16px] dark:bg-[var(--prot-dark-background-secondary)]';

const adjustCardClassName = 'rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]';

const fieldsRowClassName = 'flex flex-wrap items-center gap-[8px]';

const fieldClassName = 'flex min-w-[145px] flex-[1_0_0] flex-col gap-[4px]';

const fieldLabelClassName = `text-center font-medium whitespace-nowrap ${captionClassName} ${primaryTextClassName}`;

const stepperClassName = 'flex h-[48px] items-center rounded-[10px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const stepButtonClassName = 'flex size-[44px] flex-none cursor-pointer touch-manipulation items-center justify-center select-none [-webkit-touch-callout:none] disabled:cursor-default disabled:opacity-40';

const holdDelayMs = 400;
const repeatIntervalMs = 100;
const fastRepeatIntervalMs = 50;
const fastRepeatCount = 10;

const roundToTenth = (value) => Math.round(value * 10) / 10;

const decrease = (value, step) => Math.max(0, roundToTenth(value - step));

const increase = (value, step, max) => Math.min(max, roundToTenth(value + step));

const formatPreviousSet = (previousSet) => `${formatWorkoutWeight(previousSet.weight)}, ${previousSet.reps}회`;

function useHoldToRepeat(value, onChange) {
    const valueRef = useRef(value);
    const timerRef = useRef(null);
    const hasRepeatedRef = useRef(false);
    const removeReleaseListenersRef = useRef(() => {});

    useEffect(() => {
        valueRef.current = value;
    }, [value]);

    const stop = () => {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        removeReleaseListenersRef.current();
    };

    useEffect(() => stop, []);

    const changeOnce = (getNextValue) => {
        const nextValue = getNextValue(valueRef.current);
        if (nextValue === valueRef.current) return false;

        valueRef.current = nextValue;
        onChange(nextValue);
        return true;
    };

    const start = (event, getNextValue) => {
        if (event.button !== 0) return;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);

        stop();
        hasRepeatedRef.current = false;

        let repeatCount = 0;
        const repeat = () => {
            if (!changeOnce(getNextValue)) {
                stop();
                return;
            }
            hasRepeatedRef.current = true;
            repeatCount += 1;
            timerRef.current = setTimeout(repeat, repeatCount > fastRepeatCount ? fastRepeatIntervalMs : repeatIntervalMs);
        };
        timerRef.current = setTimeout(repeat, holdDelayMs);

        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        removeReleaseListenersRef.current = () => {
            window.removeEventListener('pointerup', stop);
            window.removeEventListener('pointercancel', stop);
            removeReleaseListenersRef.current = () => {};
        };
    };

    const click = (event, getNextValue) => {
        if (event.detail !== 0 && hasRepeatedRef.current) return;
        changeOnce(getNextValue);
    };

    return {start, stop, click};
}

function StepButton({label, className, isDisabled, hold, getNextValue, children}) {
    return (
        <button
            type="button"
            disabled={isDisabled}
            onPointerDown={event => hold.start(event, getNextValue)}
            onPointerLeave={hold.stop}
            onClick={event => hold.click(event, getNextValue)}
            onContextMenu={event => event.preventDefault()}
            aria-label={label}
            className={className}
        >
            {children}
        </button>
    );
}

function Stepper({label, value, unit, emptyText, step, max, onChange}) {
    const hold = useHoldToRepeat(value, onChange);
    const isEmptyText = value === 0 && emptyText;

    return (
        <div className={fieldClassName}>
            <span className={fieldLabelClassName}>{label}</span>
            <div className={stepperClassName}>
                <StepButton label={`${label} 줄이기`} className={stepButtonClassName} isDisabled={value <= 0} hold={hold} getNextValue={currentValue => decrease(currentValue, step)}>
                    <ThemeImg className="max-w-none flex-none" src="/images/app-workout/icon_minus.svg" darkSrc="/images/app-workout/icon_minus_dark.svg" width={13.8} height={1.8} alt=""/>
                </StepButton>
                <span className="flex min-w-0 flex-[1_0_0] items-center justify-center gap-[3px] text-center whitespace-nowrap">
                    <span className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{isEmptyText ? emptyText : value}</span>
                    {!isEmptyText && <span className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{unit}</span>}
                </span>
                <StepButton label={`${label} 늘리기`} className={stepButtonClassName} isDisabled={value >= max} hold={hold} getNextValue={currentValue => increase(currentValue, step, max)}>
                    <ThemeImg className="max-w-none flex-none" src="/images/app-workout/icon_plus.svg" darkSrc="/images/app-workout/icon_plus_dark.svg" width={13.8} height={13.8} alt=""/>
                </StepButton>
            </div>
        </div>
    );
}

function WorkoutValueFields({weight, reps, onWeightChange, onRepsChange}) {
    return (
        <div className={fieldsRowClassName}>
            <Stepper label="무게" value={weight} unit="kg" emptyText="맨몸" step={weightStep} max={maxWeight} onChange={onWeightChange}/>
            <Stepper label="횟수" value={reps} unit="회" step={repsStep} max={maxReps} onChange={onRepsChange}/>
        </div>
    );
}

export function WorkoutSetInputCard({setNumber, weight, reps, previousSet, onWeightChange, onRepsChange}) {
    return (
        <section className={cardClassName}>
            <h2 className={`font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>SET {setNumber} 입력</h2>
            <WorkoutValueFields weight={weight} reps={reps} onWeightChange={onWeightChange} onRepsChange={onRepsChange}/>
            {previousSet !== null && (
                <>
                    <span className="h-px w-full bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
                    <p className={`flex items-center justify-between gap-[12px] whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>
                        <span className="font-normal">직전 세트</span>
                        <span className="font-medium">{formatPreviousSet(previousSet)}</span>
                    </p>
                </>
            )}
        </section>
    );
}

export function WorkoutRecordAdjustCard({weight, reps, onWeightChange, onRepsChange}) {
    return (
        <div className={adjustCardClassName}>
            <WorkoutValueFields weight={weight} reps={reps} onWeightChange={onWeightChange} onRepsChange={onRepsChange}/>
        </div>
    );
}

export function WorkoutSetInputSkeleton() {
    return (
        <section className={cardClassName}>
            <div className="py-[3px]">
                <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
            </div>
            <div className={fieldsRowClassName}>
                {['무게', '횟수'].map(label => (
                    <div key={label} className={fieldClassName}>
                        <span className={fieldLabelClassName}>{label}</span>
                        <Skeleton className="h-[48px] rounded-[10px]"/>
                    </div>
                ))}
            </div>
            <span className="h-px w-full bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <p className={`flex items-center justify-between gap-[12px] whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>
                <span className="font-normal">직전 세트</span>
                <Skeleton className="my-[3px] h-[12px] w-[64px] rounded-[4px]"/>
            </p>
        </section>
    );
}
