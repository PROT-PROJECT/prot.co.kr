'use client';

import {useEffect, useRef} from "react";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {formatWorkoutWeight} from "@/lib/util/utils";

/*
 * 세트 무게, 횟수 입력. Figma PROT / Card (Kind=Content 11, State=Selected 80:4067, 다크 80:6095)
 * 수정본(12-04)은 테두리 없는 회색 카드에 'SET 3 입력', 무게와 횟수 칸(흰 칸 안 − 값 +), 구분선과 직전 세트 줄이다
 *   트레이너앱 수업 진행 중(1:11577, 31:61050), 회원앱 루틴 진행(1:7253, 31:43949)이 세트 입력 카드(WorkoutSetInputCard)로,
 *   트레이너앱 수업일지 작성, 수정(1:12240, 1:12160 의 986:20530)이 제목과 직전 세트 줄 없이 무게와 횟수 칸만 있는 카드(WorkoutRecordAdjustCard)로 쓴다
 *   다크 원본(80:6095)은 오른쪽 '실제 수행한 값' 과 왼쪽 정렬 라벨이 남아 있어 밝은 원본(80:4067)대로 그리고 색만 다크 값을 쓴다 (퍼블리싱 결정 트레이너앱.md)
 * 처음 값은 이 세트의 목표값(트레이너가 작성한 루틴 값)이다. Figma 는 SET 3 목표(80kg, 8회)와 같은 값을 그려 두었다
 * 무게가 0 이면 Figma 0kg일때 텍스트대치(1:7393) 처럼 단위 없이 맨몸으로 보인다
 * 무게, 횟수 −/+ 를 한 번 누를 때 바뀌는 양은 Figma 에 없다(11-21 확인)
 * 무게는 5kg 다. 바벨에 2.5kg 원판을 양쪽에 한 장씩 끼우는 흔한 최소 증량이고, 10kg 로는 65kg 에서 60, 70kg 을 만들 수 없다 (사용자 지시 11-23)
 * 횟수는 처음 정한 2회 그대로다 (정해야할것 회원-8). 개발 중 표시(TodoMark)는 사용자 지시(11-23)로 뺐다
 */
const weightStep = 5;
const repsStep = 2;

// 서버가 받는 최댓값 (백엔드 RoutineSet::MAX_WEIGHT, MAX_REPS, WorkoutSetRequest). + 로 이 값을 넘기지 않는다
const maxWeight = 999.9;
const maxReps = 999;

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 세트 입력 카드. 다크 시안은 회색 바탕이다
const cardClassName = 'flex flex-col gap-[6px] rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] pt-[15px] pb-[16px] dark:bg-[var(--prot-dark-background-secondary)]';

// 수업일지의 무게 및 횟수 조절 카드 (986:20530). 안쪽 여백 8px 에 칸만 있다
const adjustCardClassName = 'rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] p-[8px] dark:bg-[var(--prot-dark-background-secondary)]';

// 무게, 횟수 칸 줄. 칸이 145px 보다 좁아지면(폭 360px 화면 등) 횟수 칸이 다음 줄로 내려간다 (Figma 칸 최소 폭 145px 과 flex-wrap)
const fieldsRowClassName = 'flex flex-wrap items-center gap-[8px]';

const fieldClassName = 'flex min-w-[145px] flex-[1_0_0] flex-col gap-[4px]';

const fieldLabelClassName = `text-center font-medium whitespace-nowrap ${captionClassName} ${primaryTextClassName}`;

// 흰 칸 (값 조절). 다크 시안은 한 단계 밝은 회색이다
const stepperClassName = 'flex h-[48px] items-center rounded-[10px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

/*
 * −, + 버튼 공통 (사용자 지시 11-23, 앱에서 누르기 쉽게)
 * - Figma 감소, 증가 자리(44px)를 그대로 누르는 영역으로 쓰고 가운데에 12px 기호를 둔다 (iOS 44pt 권장 최소 크기)
 * - 빠르게 연타해도 화면이 확대되거나 글자가 선택되지 않게 하고, iOS 에서 길게 누를 때 뜨는 메뉴를 막는다
 * - 더 바뀌지 않는 끝 값(0, 최댓값)에서는 흐리게 그리고 누를 수 없다 (Figma 에 비활성 모습이 없어 투명도만 낮춘다)
 */
const stepButtonClassName = 'flex size-[44px] flex-none cursor-pointer touch-manipulation items-center justify-center select-none [-webkit-touch-callout:none] disabled:cursor-default disabled:opacity-40';

// 길게 누르면 값을 계속 바꾼다. holdDelayMs 동안 누르고 있으면 바꾸기 시작해 repeatIntervalMs 마다 바꾸고, fastRepeatCount 번 넘게 바뀌면 fastRepeatIntervalMs 마다 바꾼다. 그보다 짧게 누르면 손을 뗄 때 한 번 바꾼다
const holdDelayMs = 400;
const repeatIntervalMs = 100;
const fastRepeatIntervalMs = 50;
const fastRepeatCount = 10;

// 무게는 소수 첫째 자리까지 저장한다(정해야할것 09-D). 목표 무게가 82.5 처럼 소수일 때 더하고 뺀 값에 생기는 소수 오차를 첫째 자리로 맞춘다
const roundToTenth = (value) => Math.round(value * 10) / 10;

const decrease = (value, step) => Math.max(0, roundToTenth(value - step));

const increase = (value, step, max) => Math.min(max, roundToTenth(value + step));

// 직전 세트 줄 값 '70kg, 10회'. Figma 가운뎃점은 쉼표로 쓰고(연동-6), 무게는 앱의 다른 기록 글자처럼 붙여 쓴다(무게 0 은 맨몸)
const formatPreviousSet = (previousSet) => `${formatWorkoutWeight(previousSet.weight)}, ${previousSet.reps}회`;

/*
 * 누르고 있는 동안 값을 계속 바꾸는 −, + 버튼 동작. value: 지금 값, onChange: 바뀐 값을 받는다
 * 한 번 누르기는 손을 뗄 때 오는 click 에서 바꾼다. 누르자마자(pointerdown) 바꾸면, 버튼 위에서 시작한 스크롤도 값을 한 번 바꾼다 (스크롤이면 click 이 오지 않는다)
 * 0.4초 넘게 누르고 있으면 그때부터 계속 바꾸고, 그 뒤 손을 떼며 오는 click 에서는 더 바꾸지 않는다
 * 손을 떼거나(pointerup), 버튼 밖으로 나가거나(pointerleave), 화면을 스크롤해 누르기가 취소되거나(pointercancel), 끝 값에 닿으면 멈춘다
 * 이어서 바꿀 때는 부모가 다시 그리기 전일 수 있어서, 마지막으로 바꾼 값을 ref 에 두고 그 값에서 바꾼다
 */
function useHoldToRepeat(value, onChange) {
    const valueRef = useRef(value);
    const timerRef = useRef(null);
    // 누르고 있어서 이미 값을 바꿨는지. 손을 떼며 오는 click 에서 한 번 더 바꾸지 않게 한다
    const hasRepeatedRef = useRef(false);
    // 화면 전체에 단 손 떼기(pointerup), 누르기 취소(pointercancel) 받기를 지운다. 둘 중 하나가 오면 둘 다 지워서 받기가 쌓이지 않는다
    const removeReleaseListenersRef = useRef(() => {});

    useEffect(() => {
        valueRef.current = value;
    }, [value]);

    const stop = () => {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        removeReleaseListenersRef.current();
    };

    // 화면을 떠나면 남은 타이머와 받기를 지운다
    useEffect(() => stop, []);

    // 한 번 바꾼다. 끝 값이라 바뀌지 않으면 false
    const changeOnce = (getNextValue) => {
        const nextValue = getNextValue(valueRef.current);
        if (nextValue === valueRef.current) return false;

        valueRef.current = nextValue;
        onChange(nextValue);
        return true;
    };

    const start = (event, getNextValue) => {
        // 마우스는 왼쪽 버튼만 (터치, 펜은 0 이다)
        if (event.button !== 0) return;

        // 터치는 누른 버튼에 포인터가 묶여서 손가락이 버튼 밖으로 나가도 pointerleave 가 오지 않는다. 묶음을 풀어 밖으로 나가면 멈추게 한다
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

        // 끝 값에서 버튼이 비활성으로 바뀌면 그 버튼에는 pointerup 이 오지 않을 수 있어 화면 전체에서 받는다
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        removeReleaseListenersRef.current = () => {
            window.removeEventListener('pointerup', stop);
            window.removeEventListener('pointercancel', stop);
            removeReleaseListenersRef.current = () => {};
        };
    };

    // click 은 손을 뗄 때(스크롤로 취소되지 않았을 때)와 키보드(Enter, Space), 화면 읽기 프로그램(detail 0)에서 온다
    // 포인터로 누르고 있어서 이미 바꿨으면 바꾸지 않는다
    const click = (event, getNextValue) => {
        if (event.detail !== 0 && hasRepeatedRef.current) return;
        changeOnce(getNextValue);
    };

    return {start, stop, click};
}

// −, + 버튼. getNextValue: 지금 값을 받아 한 번 누른 뒤의 값을 돌려준다, isDisabled: 끝 값이라 더 바뀌지 않는지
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


// 값 조절 칸 (흰 칸 안 − 값 +). label: 칸 이름(무게, 횟수), max: + 로 올릴 수 있는 최댓값, emptyText: 0 일 때 단위 대신 보여 줄 문구(맨몸)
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
                {/* 값은 길어도(999.9) 칸 안 가운데에 둔다. 칸이 가장 좁을 때(145px) 넘친 몇 px 은 양옆 버튼 빈자리에 들어가 기호와 겹치지 않는다 */}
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

// 무게, 횟수 칸 줄. weight, reps: 지금 무게(kg)와 횟수, onWeightChange, onRepsChange: −, + 로 바뀐 값을 받는다
function WorkoutValueFields({weight, reps, onWeightChange, onRepsChange}) {
    return (
        <div className={fieldsRowClassName}>
            <Stepper label="무게" value={weight} unit="kg" emptyText="맨몸" step={weightStep} max={maxWeight} onChange={onWeightChange}/>
            <Stepper label="횟수" value={reps} unit="회" step={repsStep} max={maxReps} onChange={onRepsChange}/>
        </div>
    );
}

/*
 * 값을 부모가 가지는 세트 입력 카드. 트레이너앱 수업 진행 중과 회원앱 루틴 진행은 이 값을 세트 완료 요청에 넣는다
 * setNumber: 지금 세트 번호, weight, reps: 지금 무게(kg)와 횟수, onWeightChange, onRepsChange: −, + 로 바뀐 값을 받는다
 * previousSet: 직전 세트 {weight, reps} (lib/util/utils 의 findPreviousSet). 첫 세트처럼 직전 세트가 없으면 null 이고 구분선과 직전 세트 줄을 그리지 않는다 (Figma 에 없는 모습)
 */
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

// 수업일지 작성, 수정의 무게 및 횟수 조절 카드 (제목과 직전 세트 줄이 없다). 값과 −, + 는 세트 입력 카드와 같다
export function WorkoutRecordAdjustCard({weight, reps, onWeightChange, onRepsChange}) {
    return (
        <div className={adjustCardClassName}>
            <WorkoutValueFields weight={weight} reps={reps} onWeightChange={onWeightChange} onRepsChange={onRepsChange}/>
        </div>
    );
}

// 로딩 중 세트 입력 카드 자리. 고정 문구(무게, 횟수, 직전 세트)는 그대로 두고 세트 번호, 흰 칸, 직전 세트 값을 회색 상자로 그린다
// 직전 세트 줄까지 그린 Figma 카드 높이(158px)다. 첫 세트는 받은 뒤 그 줄이 없어 카드가 31px 낮아진다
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
                <Skeleton as="span" className="my-[3px] h-[12px] w-[64px] rounded-[4px]"/>
            </p>
        </section>
    );
}
