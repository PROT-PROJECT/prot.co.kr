'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import {bottomFadeClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, cardClassName, headerTitleClassName, previousButtonClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useDragScroll from "@/hooks/useDragScroll";

/*
 * 세트 설정 화면의 틀(제목 줄, 하단 버튼 띠)과 운동 탭 줄, 세트 표. Figma 세트 설정 · 기본(1:12818, 다크 31:28832)
 * 회원 일지 작성의 세트 설정(RoutineSetForm)과 지난 수업 일지 작성의 운동 추가 세트 설정(LessonExerciseSetForm)이 같이 쓴다
 * 운동 탭: 고른 운동 순서이고 화면 폭 전체가 가로로 스크롤된다. 운동 이름은 API 값이라 줄바꿈하지 않고 탭이 늘어난다
 *   Figma 기본 프레임은 첫 두 탭에만 끌어서 옮기기 그림이 있고(첫 탭은 그림이 탭 밖으로 나온다), 펼침 프레임과 나머지 탭에는 없어서 그림 없이 통일한다
 *   탭 폭은 운동 이름이 API 값이라 고정하지 않고, 나머지 탭(4개)의 글자 뒤 여백(35.43px)을 쓴다
 * 세트 행: Figma 수정본(12-04)은 세트 번호 원(22px) 아래 분류 글자를 두는 세트 칸(986:19811)과, 회색 칸 안 44px −, + 자리에 12px 기호를 둔 무게, 횟수 칸이다. 줄 사이 선과 분류 열 제목은 없다
 *   Figma 는 3세트 한 행만 고른 모습(회색 바탕 줄, 흰 칸, 빨간 번호 원)으로 그렸지만, 고른 행에서만 되는 기능이 없어 모든 행을 고르지 않은 모습으로 맞춘다 (사용자 지시 12-08, 정해야할것 확정된 것 트레이너-23)
 *   분류(준비, 본세트)가 있는 세트 표는 세트 칸을 누를 때마다 분류가 바뀐다 (준비 ↔ 본세트). Figma 에 분류를 바꾸는 방법이 없어 정했다 (사용자 지시 12-08, 정해야할것 확정된 것 트레이너-23)
 *   무게, 횟수 −/+ 한 번에 바뀌는 양은 Figma 에 없다. 무게는 회원앱 루틴 진행과 같은 5kg(2.5kg 원판 한 쌍), 횟수는 2회로 둔다 (사용자 지시 11-24, 정해야할것 회원-8). 서버가 받는 범위(0 ~ 999.9kg, 0 ~ 999회) 안에서 바뀐다
 *   오른쪽 − 는 그 세트를 지운다. 세트가 하나 남으면 지울 수 없다 (세트가 없는 운동은 서버가 저장을 거절한다)
 *   + 세트 추가는 마지막 세트의 무게, 횟수를 이어받은 세트를 더한다
 *     + 세트 추가 위(마지막 세트의 무게, 횟수 칸 아래 7.86px)가 아래(카드 안쪽 아래 15.72px)보다 좁아 보여서, 위도 15.72px 로 맞춘다 (사용자 지시 12-08)
 */

const weightStep = 5;
const repsStep = 2;

// 무게, 횟수 한 번에 바뀌는 양과 서버가 받는 최댓값 (RoutineSet::MAX_WEIGHT, MAX_REPS)
const stepRules = {
    weight: {step: weightStep, max: 999.9},
    reps: {step: repsStep, max: 999},
};

// 세트 행 (Figma 세트 1 · 무게 및 횟수 1:13025). 세트 칸 40px, 무게와 횟수 칸은 남은 폭을 나누고, 지우기 칸 24px, 칸 사이 4px
const setRowClassName = 'flex h-[51.71px] items-center gap-[4px]';

// 운동 탭. 고른 탭만 Figma 에 테두리가 없어서 투명 테두리를 둬 고를 때 크기가 바뀌지 않게 한다
const tabClassName = 'flex h-[37px] flex-none cursor-pointer items-center gap-[6px] rounded-[12px] border pr-[35.43px] pl-[11.571px] whitespace-nowrap';

const selectedTabClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherTabClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 세트 행 무게, 횟수 칸 (무게 조절 1:13030). Figma 의 고르지 않은 행 모습인 회색 칸이다
const stepperClassName = 'flex h-[44px] min-w-0 flex-[1_0_0] items-center rounded-[8px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-background-secondary)]';

// 세트 번호 원 (Figma 의 고르지 않은 행 모습)
const setNumberClassName = `flex size-[22px] items-center justify-center rounded-[11px] bg-[var(--prot-color-surface-canvas)] font-bold ${captionClassName} ${primaryTextClassName} dark:bg-[var(--prot-dark-background-secondary)]`;

// 세트 칸 (번호 원 아래 분류)
const setCellClassName = 'relative flex w-[40px] flex-none flex-col items-center justify-center';

// 분류를 바꾸는 세트 칸 버튼. 행 높이만큼 늘이고 touch-target 으로 누르는 폭을 44px 로 넓힌다 (옆 칸과는 4px 떨어져 겹치지 않는다)
// −, + 처럼 빠르게 이어 눌러도 화면이 확대되지 않게 touch-manipulation 을 준다
const setTypeButtonClassName = `${setCellClassName} cursor-pointer touch-manipulation self-stretch touch-target`;

// −, + 는 Figma 감소, 증가 자리(44px)를 그대로 누르는 영역으로 쓰고 가운데에 12px 기호를 둔다 (세트 입력 카드와 같은 그림)
const stepButtonClassName = 'flex size-[44px] flex-none cursor-pointer touch-manipulation items-center justify-center select-none';

// 세트 설정 저장하기 버튼 (PROT / Button, Size=Medium). 수정본 PROT / Button 원본은 글자가 Label(14px)이다. 저장하기만 Figma 에서 Bold 로 남아 있다
// 누를 수 없을 때(고른 운동이 없거나 저장 중)는 운동추가 다음으로 버튼처럼 프로젝트의 비활성 주 버튼 색이다 (disabledPrimaryButtonClassName)
const saveButtonClassName = `flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999] ${labelClassName}`;

// 서버가 무게를 소수 첫째 자리까지 받아서 바꾼 값도 소수 첫째 자리로 맞춘다 (무게 62.5 에서 10 을 빼도 52.5, 소수 계산 오차 없이)
const roundToTenth = (value) => Math.round(value * 10) / 10;

const decrease = (value, step) => Math.max(0, roundToTenth(value - step));

const increase = (value, step, max) => Math.min(max, roundToTenth(value + step));

/*
 * 세트 설정 화면 틀. 제목 줄(뒤로가기, 세트 설정)과 본문(children), 화면 아래에 고정한 하단 버튼 띠(이전으로, 저장하기)다
 * fallbackHref: 뒤로가기에 돌아갈 기록이 없을 때 갈 작성 화면, previousHref: 이전으로가 기록을 바꿔 가는 운동추가 주소, onSave: 저장하기를 눌렀을 때, isSaveDisabled: 저장하기를 누를 수 없을 때
 */
export function ExerciseSetScreen({fallbackHref, previousHref, onSave, isSaveDisabled = false, children}) {
    return (
        // 하단 버튼 띠는 화면 아래에 고정된다. 접힌 상태의 Figma 아래 빈 공간(173px) 대신 띠 자리(86px)와 24px 만 비운다 (펼친 상태에서도 마지막 코멘트 칸이 띠에 가리지 않는다)
        <div className="pb-[110px]">
            {/* 제목은 고정 문구라 가운데에 둔다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[11px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[1px]"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>세트 설정</h1>
            </header>

            <main className="px-[20px]">
                {children}
            </main>

            {/* Figma shadow 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다 */}
            <div className={`flex items-start gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <Link href={previousHref} replace className={previousButtonClassName}>이전으로</Link>
                <button type="button" onClick={onSave} disabled={isSaveDisabled} className={saveButtonClassName}>저장하기</button>
            </div>
        </div>
    );
}

// onStep: 누른 쪽(-1 은 −, 1 은 +)을 받아 값을 바꾼다
function Stepper({label, value, unit, onStep}) {
    return (
        <div className={stepperClassName}>
            <button type="button" onClick={() => onStep(-1)} aria-label={`${label} 줄이기`} className={stepButtonClassName}>
                <ThemeImg className="max-w-none flex-none" src="/images/app-workout/icon_minus.svg" darkSrc="/images/app-workout/icon_minus_dark.svg" width={13.8} height={1.8} alt=""/>
            </button>
            {/* 값은 칸 가운데에 둔다. 390 폭에서 칸은 약 130px 이고 값 자리는 약 42px 라, 긴 값(999.9)은 몇 px 이 양옆 버튼 빈자리로 넘치지만 기호와 겹치지 않는다 */}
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

// 운동 탭 줄. exercises: 고른 순서의 운동 [{id, name}], selectedExerciseId: 고른 탭의 운동 id, onSelect: 탭을 눌렀을 때 (운동 id)
export function ExerciseTabs({exercises, selectedExerciseId, onSelect}) {
    const dragScrollRef = useDragScroll();

    return (
        // 탭 줄은 화면 폭 전체가 가로로 스크롤되고 탭은 양옆 20px 안쪽에서 시작한다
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

/*
 * 세트 표 (Figma 1:13024). 열 제목 세트는 왼쪽, 무게 (kg), 횟수는 각 칸 가운데에 있다
 * exerciseName: 표 이름에 쓰는 운동 이름, sets: 세트 [{key(화면 안 구분 값), weight, reps, type(분류가 있는 표만)}]
 * onChangeSets: 지금 세트 목록을 받아 바꾼 목록을 돌려주는 함수를 받는다 (−/+ 를 빠르게 이어 눌러도 바로 앞 상태를 기준으로 바꾼다)
 * createSet: 마지막 세트를 받아 + 세트 추가로 더할 세트를 돌려준다
 * setTypes: 세트 분류 [{value, label}]. 주면 세트 번호 아래 분류 글자를 쓰고 세트 칸을 누를 때마다 다음 분류로 바꾼다 (없으면 번호만 그린다)
 */
export function ExerciseSetTable({exerciseName, sets, onChangeSets, createSet, setTypes}) {
    // 세트 하나의 무게나 횟수를 한 단계 바꾼다
    const stepSet = (setKey, fieldName, direction) => onChangeSets(currentSets => currentSets.map(set => {
        if (set.key !== setKey) return set;
        const {step, max} = stepRules[fieldName];
        return {...set, [fieldName]: direction < 0 ? decrease(set[fieldName], step) : increase(set[fieldName], step, max)};
    }));

    const removeSet = (setKey) => onChangeSets(currentSets => currentSets.filter(set => set.key !== setKey));

    // 세트 칸을 누를 때마다 다음 분류로 바꾼다 (준비 ↔ 본세트)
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
                            {/* 세트 칸: 번호 원 아래 분류. 분류는 길면 말줄임한다. 분류가 있으면 칸을 눌러 분류를 바꾼다 */}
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
                            {/* 세트가 하나 남으면 지울 수 없게 빈 칸으로 둔다 */}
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
