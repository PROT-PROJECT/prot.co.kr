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

// 트레이너앱 세트 설정. Figma 세트 설정 · 기본(1:12818, 다크 31:28832), 세트 설정 · 휴식·템포·RPE 펼침(1:12987, 다크 31:29000) 390x844 기준
// 두 프레임은 세트 간 설정 (선택) 아코디언만 접히고 펼친 같은 화면이라 눌러 펼치고 접는다 (기본 프레임처럼 접힌 상태로 시작). Figma 연결이 없어 펼치는 전환은 넣지 않는다
// 운동별 코멘트도 같은 아코디언(PROT / Controls Accordion)이라 눌러 접을 수 있게 하고, Figma 처럼 펼친 상태로 시작한다. 화살표는 Figma 가 접힘, 펼침 모두 위 방향으로 그렸지만, 접혀 있으면 아래, 펼쳐 있으면 위를 가리키게 한다 (사용자 지시 12-08)
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 이 화면 묶음에는 Figma 연결이 없어서 섹션 제목(운동추가 → 세트추가)의 순서대로 잇는다
// 이동
//   운동 추가와 세트 설정은 일지 작성에서 운동을 더하는 한 단계라 기록을 바꿔(replace) 오가고 기록에는 한 칸만 남긴다
//   이전으로 → 운동 추가(/trainer/users/{id}/routines/new/exercises)로 기록을 바꿔 간다
//   뒤로가기 → 이전 화면(일지 작성)으로 돌아간다
//   저장하기 → 일지 작성(/trainer/users/{id}/routines/new)으로 돌아간다. 세트와 코멘트는 고칠 때마다 작성 중인 일지 값에 들어가 있고, 일지 전체 저장은 일지 작성의 저장하기가 맡는다
//     이전 화면으로 돌아가고, 기록이 없으면 일지 작성으로 간다
// 값은 일지 작성 흐름이 같이 쓰는 RoutineDraftProvider 의 구성 운동이다 (설계 09 화면별 API 67). 운동 탭은 구성 운동 순서이고, 운동마다 세트와 코멘트를 따로 둔다
// 운동 탭 줄과 세트 표는 지난 수업 일지 작성의 운동 추가와 같이 쓰는 ExerciseSetTable 이 그린다 (탭과 세트 행 모양, −/+ 단위는 그 파일에 적었다)
//   세트 번호 아래에 분류(준비, 본세트)를 쓰고, 세트 칸을 누를 때마다 분류가 바뀐다 (사용자 지시 12-08, 정해야할것 확정된 것 트레이너-23). 새 세트는 본세트로 시작한다
//   + 세트 추가는 마지막 세트의 무게, 횟수를 이어받은 본세트를 더한다
// 세트 간 설정의 휴식, 템포, 목표 RPE 는 고르는 화면이 Figma 에 없어서 정했다 (사용자 지시 12-08, 정해야할것 트레이너-5. 고객 확인 전 기본안). 서버는 휴식 0 ~ 3600초, 템포 30자, RPE 1 ~ 10 을 받는다 (09-B)
//   휴식, 목표 RPE: 줄을 누르면 목록 시트(AppSelect)가 올라와 고른다 (가능시간 등록 시트와 같은 방식, 확정된 것 트레이너-4, 사용자 지시 12-10)
//     휴식은 30초부터 10분까지 30초 단위, 목표 RPE 는 1 ~ 10 이다. 맨 위 '없음' 으로 비울 수 있다. 저장된 휴식이 목록에 없는 값(45초 등)이면 그 값도 목록에 넣는다
//   템포: 값 자리에 입력칸을 두고 '3-1-1' 같은 글자를 서버 최대 30자까지 적는다. 비우면 '없음' 이다
//   고른 값은 작성 중인 일지 값에 들어가고 일지 작성의 저장하기가 같이 저장한다. 휴식은 회원앱 루틴 진행의 세트 완료 뒤 휴식 시간이 된다
// 운동별 코멘트는 Figma 에 그려진 글이 입력 예시라 비워 두고 시작한다. 서버가 받는 300자까지 쓴다
// Figma 기본 프레임의 빈 상자(1:12819)와 제목 줄 오른쪽 빈 칸(1:12970)은 그림이 없어 넣지 않았다

// 세트 분류 (준비, 본세트). 세트 칸을 누르면 이 순서대로 돌아가며 바뀐다
const routineSetTypes = toSelectOptions(Object.values(RoutineSetType), FormatRoutineSetType);

// 서버 운동별 코멘트 최대 길이 (RoutineRequest comment max:300)
const commentMaxLength = 300;

// 서버 템포 최대 길이 (RoutineRequest tempo max:30)
const tempoMaxLength = 30;

// 휴식 목록 (30초 ~ 10분, 30초 단위)
const restSecondOptions = Array.from({length: 20}, (_, index) => (index + 1) * 30);

// 휴식, 목표 RPE 값 글자. 값이 없으면 '없음'
// 값을 정하지 않은 세트 간 설정의 문구는 Figma 에 없어 '없음' 으로 둔다 (사용자 지시 12-11, 확정된 것 트레이너연동-16 일부)
const emptyIntervalLabel = '없음';

const formatRestSeconds = (restSeconds) => `${restSeconds}초`;

const formatTargetRpe = (targetRpe) => `${targetRpe} / 10`;

// 목록 시트 맨 위 '없음' (값을 비운다)
const emptyIntervalOption = {value: null, label: emptyIntervalLabel};

// 목표 RPE 목록 (1 ~ 10)
const targetRpeOptions = [emptyIntervalOption, ...Array.from({length: 10}, (_, index) => ({value: index + 1, label: formatTargetRpe(index + 1)}))];

// 휴식 목록. 저장된 값이 목록에 없으면 그 값도 넣어 다시 고를 수 있게 한다
const getRestSecondOptions = (restSeconds) => {
    const seconds = restSeconds === null || restSecondOptions.includes(restSeconds)
        ? restSecondOptions
        : [...restSecondOptions, restSeconds].sort((first, second) => first - second);
    return [emptyIntervalOption, ...seconds.map(second => ({value: second, label: formatRestSeconds(second)}))];
};

// 세트 간 설정 줄. 위 두 줄은 Figma 처럼 둘레 테두리가 있다
const intervalRowClassName = `relative flex w-full cursor-pointer items-center gap-[12px] text-left font-semibold ${bodySmallClassName}`;

const borderedIntervalRowClassName = 'border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[15px] py-[13px] dark:border-[var(--prot-dark-surface-selected)]';

// 이름 칸 폭은 Figma 줄마다 37, 25, 72px 로 달라서 목표 RPE 가 들어가는 72px 로 통일한다
const intervalLabelClassName = `w-[72px] flex-none ${secondaryTextClassName}`;

// 값은 길면 줄을 바꾼다
const intervalValueClassName = `min-w-0 flex-1 wrap-anywhere ${primaryTextClassName}`;

// PROT / Controls (Kind=Accordion). 테두리가 있어서 글자는 바깥에서 14px 안쪽이다
const accordionButtonClassName = 'flex h-[51px] w-full cursor-pointer items-center justify-between gap-[12px] rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[13px] text-left dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

// isOpen: 펼쳐 있는지. 펼쳐 있으면 위, 접혀 있으면 아래를 가리킨다
function AccordionArrow({isOpen}) {
    // Figma 화살표는 4.5x9 그림을 -90도 돌려 위를 가리킨다. 접혀 있으면 90도 돌려 아래를 가리킨다
    return (
        <span className="flex h-[4.5px] w-[9px] flex-none items-center justify-center">
            <ThemeImg className={`max-w-none flex-none ${isOpen ? '-rotate-90' : 'rotate-90'}`} src="/images/trainer-lessons/icon_chevron.svg" darkSrc="/images/trainer-lessons/icon_chevron_dark.svg" width={6.15} height={10.65} alt=""/>
        </span>
    );
}

// centerUserId: 일지를 쓰는 회원(CenterUser) id (화면 주소에 쓴다)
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
            {/* 새로고침 등으로 작성 중인 값이 사라져 고른 운동이 없으면 안내만 둔다 */}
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

// 고른 운동 하나의 운동 탭 줄, 세트 표, 세트 간 설정, 코멘트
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
                {/* PROT / Card (Kind=Content 17). Figma 는 위 두 줄에 둘레 테두리가 있어 카드 테두리 안쪽에 선이 한 번 더 보인다 */}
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
                {/* PROT / Card (Kind=Exercise 72). 테두리가 있어서 여백은 변수 이름의 값(12.97, 13.571, 13.57)을 쓴다. 두 줄 높이로 두고 넘치면 안에서 스크롤한다 */}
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
