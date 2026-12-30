'use client';

import {useEffect, useId, useRef, useState} from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, cardClassName, headerTitleClassName, libraryButtonClassName, primaryTextClassName, secondaryTextClassName, textareaBorderClassName, textareaFieldClassName} from "@/components/trainer/trainerClassNames";
import {toRoutineParams, useRoutineDraft} from "@/components/trainer/RoutineDraftProvider";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import useGoBack from "@/hooks/useGoBack";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import {BodyPart, FormatBodyPart, FormatRoutineDifficulty, FormatWeekday, RoutineDifficulty, RoutineSetType, WeekdayDays} from "@/enums/types";
import trainerRoutinesApi from "@/lib/api/trainer/trainerRoutinesApi";
import {showAlert} from "@/lib/util/dialog";
import {extractNumber, getObjectParticle} from "@/lib/util/utils";

const bodyParts = [BodyPart.LOWER, BodyPart.UPPER, BodyPart.CORE, BodyPart.FULL_BODY, BodyPart.CARDIO].map(key => ({key, label: FormatBodyPart[key]}));

const difficulties = Object.values(RoutineDifficulty).map(key => ({key, label: FormatRoutineDifficulty[key]}));

const titleMaxLength = 50;

const memoMaxLength = 500;

const targetMinutesMaxLength = 3;

const exerciseRowPitch = 68;

const formatRoutineExerciseDetail = (routineExercise) => {
    const {routineSets, exercise} = routineExercise;
    const representativeSet = routineSets.find(routineSet => routineSet.type === RoutineSetType.MAIN) ?? routineSets[0];

    return [`${routineSets.length}세트`, `${representativeSet.reps}회`, `${representativeSet.weight}kg`, exercise.equipment].filter(Boolean).join(' · ');
};

const fieldLabelClassName = `block font-medium ${captionClassName} ${secondaryTextClassName}`;

const fieldDividerClassName = 'border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const fieldInputClassName = `block h-[20px] w-full min-w-0 bg-transparent outline-none ${bodySmallClassName} ${primaryTextClassName}`;

const chipClassName = `flex h-[29px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[7px] text-center whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]`;

const selectedChipColorClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const selectedChipClassName = `font-semibold ${selectedChipColorClassName}`;
const selectedWeekdayChipClassName = `font-bold ${selectedChipColorClassName}`;

const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] font-semibold text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]';

const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const weekdayChipClassName = `relative flex h-[29px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[4.5px] text-center whitespace-nowrap before:absolute before:-inset-x-[2.5px] before:-inset-y-[7.5px] ${bodySmallClassName}`;

const saveButtonClassName = `flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

function ChipGroup({label, options, selectedKey, onSelect}) {
    return (
        <div role="group" aria-label={label} className="mt-[6px] flex flex-wrap gap-[6px]">
            {options.map(option => {
                const isSelected = option.key === selectedKey;
                return (
                    <button key={option.key} type="button" aria-pressed={isSelected} onClick={() => onSelect(option.key)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}

function ChipGroupSkeleton({count}) {
    return (
        <div className="mt-[6px] flex flex-wrap gap-[6px]">
            {Array.from({length: count}, (_, index) => <Skeleton key={index} className="h-[29px] w-[40px] rounded-[var(--prot-shared-cornerradius-100,100px)]"/>)}
        </div>
    );
}

function RoutineFormSkeleton() {
    return (
        <div aria-busy="true">
            <div className="px-[20px]">
                <section className="mt-[21.67px]">
                    <h2 className={sectionTitleClassName}>루틴 정보</h2>
                    <div className={`mt-[8px] px-[13.66px] pt-[13.67px] pb-[22.33px] ${cardClassName}`}>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <p className={fieldLabelClassName}>루틴 이름</p>
                            <Skeleton className="mt-[5.33px] mb-[3px] h-[14px] w-[120px] rounded-[4px]"/>
                        </div>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <p className={fieldLabelClassName}>대상 부위</p>
                            <ChipGroupSkeleton count={bodyParts.length}/>
                        </div>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <p className={fieldLabelClassName}>난이도</p>
                            <ChipGroupSkeleton count={difficulties.length}/>
                        </div>
                        <div className="pt-[7px]">
                            <p className={fieldLabelClassName}>목표 시간</p>
                            <Skeleton className="mt-[5.34px] mb-[3px] h-[14px] w-[40px] rounded-[4px]"/>
                        </div>
                    </div>
                </section>

                <section className="mt-[20px]">
                    <div className="flex items-center gap-[6px] whitespace-nowrap">
                        <h2 className={sectionTitleClassName}>루틴 메모</h2>
                        <span className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>선택</span>
                    </div>
                    <Skeleton className="mt-[8px] h-[62px] rounded-[18px]"/>
                </section>

                <section className="mt-[20px]">
                    <h2 className="flex items-center gap-[4px] pl-[10.34px] whitespace-nowrap">
                        <span className={`font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>구성 운동</span>
                        <Skeleton className="my-[3px] h-[14px] w-[24px] rounded-[4px]"/>
                    </h2>
                    <ul className="mt-[10px] flex flex-col gap-[8px]">
                        {[1, 2].map(key => <Skeleton key={key} className="h-[60px] rounded-[var(--prot-shared-cornerradius-18,18px)]"/>)}
                    </ul>
                    <Skeleton className="mt-[8px] h-[42.67px] rounded-[12px]"/>
                    <Skeleton className="mt-[8px] h-[46.67px] rounded-[12px]"/>
                </section>

                <section className="mt-[20px]">
                    <h2 className={sectionTitleClassName}>반복 / 알림</h2>
                    <Skeleton className="mt-[8px] h-[144.67px] rounded-[var(--prot-shared-cornerradius-18,18px)]"/>
                </section>
            </div>

            <div className={`flex h-[calc(86px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[12px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" disabled className={`h-[52px] w-[132.35px] flex-none ${disabledPrimaryButtonClassName} ${labelClassName}`}>임시저장</button>
                <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>저장하기</button>
            </div>
        </div>
    );
}

export default function RoutineForm({centerUserId}) {
    const searchParams = useSearchParams();
    const editingRoutineId = searchParams.get('routine');
    const {routine, loadRoutine} = useRoutineDraft();
    const needsRoutine = editingRoutineId !== null && (routine === null || String(routine.id) !== editingRoutineId);
    const {data: savedRoutine, isFetchedAfterMount, isError} = useQuery({
        queryKey: ['trainer', 'routines', editingRoutineId],
        queryFn: () => trainerRoutinesApi.show(editingRoutineId).then(response => response.data.data),
        enabled: needsRoutine,
        staleTime: 0,
        gcTime: 0,
    });

    useEffect(() => {
        if (needsRoutine && isFetchedAfterMount && savedRoutine !== undefined) loadRoutine(savedRoutine);
    }, [needsRoutine, isFetchedAfterMount, savedRoutine]);

    return (
        <div className="pb-[110px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
                <BackButton icon="close" fallbackHref={`/trainer/users/${centerUserId}/routines`} className="mt-[1.67px]"/>
                <h1 className={`font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>회원 루틴 작성</h1>
            </header>

            {needsRoutine && !isError && <RoutineFormSkeleton/>}
            {!needsRoutine && <RoutineFormFields centerUserId={centerUserId}/>}
        </div>
    );
}

function RoutineFormFields({centerUserId}) {
    const {routine, routineInfo, changeRoutineInfo, routineExercises, moveRoutineExercise, loadRoutine} = useRoutineDraft();
    const {title, bodyPart, difficulty, targetMinutes, memo, repeatWeekdays, isStartAlarmOn, startAlarmTime} = routineInfo;
    const titleInputId = useId();
    const targetMinutesInputId = useId();
    const memoInputId = useId();
    const repeatLabelId = useId();
    const alarmLabelId = useId();
    const queryClient = useQueryClient();
    const goBackToRoutines = useGoBack(`/trainer/users/${centerUserId}/routines`);
    const [dragState, setDragState] = useState(null);
    const dragStartRef = useRef(null);

    const {canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const {openDialog, dialogProps} = useTrainerDialog();

    // isDraft: false 저장하기, true 임시저장, 'leave' 나가면서 임시저장
    const saveMutation = useMutation({
        // 오프라인에서도 요청을 붙잡아 두지 않고 바로 실패시켜 창을 띄운다
        networkMode: 'always',
        mutationFn: (isDraft) => {
            const params = toRoutineParams(routineInfo, routineExercises, isDraft);
            const config = {skipErrorPage: true};
            return routine === null ? trainerRoutinesApi.store({center_user_id: centerUserId, ...params}, config) : trainerRoutinesApi.update(routine.id, params, config);
        },
        // Figma 12 저장 실패(1836:37485). 서버가 거절한 요청(4xx)은 그 문구가 알림으로 뜬다
        onError: (error, isDraft) => {
            if (error.response && error.response.status < 500) return;
            openDialog({
                title: '변경 사항을 저장하지 못했어요',
                description: '연결을 확인하고 다시 저장해 주세요.\n작성한 내용은 이 화면에 남아 있어요.',
                confirmLabel: '다시 저장하기',
                cancelLabel: '이어서 수정',
                onConfirm: () => saveMutation.mutate(isDraft === 'leave' ? true : isDraft),
            });
        },
        onSuccess: async (response, isDraft) => {
            await queryClient.invalidateQueries({queryKey: ['trainer', 'routines']});
            if (isDraft === 'leave') return;
            if (isDraft) {
                loadRoutine(response.data.data);
                showAlert({title: '임시저장했어요'});
                return;
            }
            // Figma 12 루틴 저장 완료
            const memberName = trainerUser?.center_user.name;
            openDialog({
                title: '루틴을 저장했어요',
                description: `${memberName ? `${memberName} 회원의 ` : ''}루틴에\n‘${title.trim()}’${getObjectParticle(title.trim())} 추가했어요.`,
                confirmLabel: '루틴 보기',
                onConfirm: goBackToRoutines,
                onDismiss: goBackToRoutines,
            });
        },
    });

    const toggleRepeatWeekday = (weekday) => {
        const nextWeekdays = repeatWeekdays.includes(weekday) ? repeatWeekdays.filter(repeatWeekday => repeatWeekday !== weekday) : [...repeatWeekdays, weekday];
        changeRoutineInfo('repeatWeekdays', nextWeekdays);
        if (nextWeekdays.length === 0) changeRoutineInfo('isStartAlarmOn', false);
    };

    const isSavedRoutine = routine !== null && routine.is_draft === 0;
    const isLeaving = saveMutation.isSuccess && saveMutation.variables === false;
    const canSave = Boolean(title.trim() && bodyPart && difficulty && Number(targetMinutes) > 0) && !saveMutation.isPending && !isLeaving;
    const canSaveDraft = Boolean(title.trim()) && !isSavedRoutine && !saveMutation.isPending && !isLeaving;

    // Figma 12 루틴 나가기. 임시저장할 수 있을 때만 묻는다. 운동 추가, 세트 설정 같은 하위 화면으로 갈 때는 묻지 않는다
    useLeaveConfirm(canSaveDraft, () => new Promise(resolve => openDialog({
        title: '루틴을 임시저장할까요?',
        description: '작성 중인 루틴을 그대로 두고\n나중에 이어서 설정할 수 있어요.',
        confirmLabel: '임시저장 후 나가기',
        cancelLabel: '이어서 작성',
        onConfirm: () => saveMutation.mutateAsync('leave').then(() => resolve(true), () => resolve(false)),
        onCancel: () => resolve(false),
        onDismiss: () => resolve(false),
    })), `/trainer/users/${centerUserId}/routines/new/`);

    const startDrag = (event, index) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragStartRef.current = {index, startY: event.clientY};
        setDragState({index, offset: 0});
    };
    const moveDrag = (event) => {
        if (dragStartRef.current === null) return;
        setDragState({index: dragStartRef.current.index, offset: event.clientY - dragStartRef.current.startY});
    };
    const endDrag = () => {
        if (dragStartRef.current === null) return;
        const {index} = dragStartRef.current;
        const targetIndex = Math.min(Math.max(index + Math.round(dragState.offset / exerciseRowPitch), 0), routineExercises.length - 1);
        if (targetIndex !== index) moveRoutineExercise(index, targetIndex);
        dragStartRef.current = null;
        setDragState(null);
    };

    return (
        <>
            <main className="px-[20px]">
                <section className="mt-[21.67px]">
                    <h2 className={sectionTitleClassName}>루틴 정보</h2>
                    <div className={`mt-[8px] px-[13.66px] pt-[13.67px] pb-[22.33px] ${cardClassName}`}>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <label htmlFor={titleInputId} className={fieldLabelClassName}>루틴 이름</label>
                            <input id={titleInputId} type="text" name="title" maxLength={titleMaxLength} value={title} onChange={event => changeRoutineInfo('title', event.target.value)} className={`mt-[2.33px] font-bold ${fieldInputClassName}`}/>
                        </div>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <p className={fieldLabelClassName}>대상 부위</p>
                            <ChipGroup label="대상 부위" options={bodyParts} selectedKey={bodyPart} onSelect={key => changeRoutineInfo('bodyPart', key)}/>
                        </div>
                        <div className={`pt-[7px] pb-[8.67px] ${fieldDividerClassName}`}>
                            <p className={fieldLabelClassName}>난이도</p>
                            <ChipGroup label="난이도" options={difficulties} selectedKey={difficulty} onSelect={key => changeRoutineInfo('difficulty', key)}/>
                        </div>
                        <div className="pt-[7px]">
                            <label htmlFor={targetMinutesInputId} className={fieldLabelClassName}>목표 시간</label>
                            <span className="mt-[2.34px] flex items-center">
                                <input
                                    id={targetMinutesInputId}
                                    type="text"
                                    inputMode="numeric"
                                    name="targetMinutes"
                                    maxLength={targetMinutesMaxLength}
                                    value={targetMinutes}
                                    onChange={event => changeRoutineInfo('targetMinutes', extractNumber(event.target.value))}
                                    style={{width: targetMinutes === '' ? '100%' : `${targetMinutes.length + 0.5}ch`}}
                                    className={`flex-none font-medium ${fieldInputClassName}`}
                                />
                                {targetMinutes !== '' && <span className={`font-medium ${bodySmallClassName} ${primaryTextClassName}`}>분</span>}
                            </span>
                            {/* 시안에 없는 안내. 나머지를 다 채웠는데 저장 버튼이 꺼져 있으면 이유를 알린다 */}
                            {Boolean(title.trim() && bodyPart && difficulty) && !(Number(targetMinutes) > 0) && (
                                <p role="status" className="mt-[4px] font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]">목표 시간을 입력하면 저장할 수 있어요</p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="mt-[20px] flex flex-col gap-[8px]">
                    <div className="flex items-center gap-[6px] whitespace-nowrap">
                        <label htmlFor={memoInputId} className={sectionTitleClassName}>루틴 메모</label>
                        <span className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>선택</span>
                    </div>
                    <textarea
                        id={memoInputId}
                        name="memo"
                        rows={1}
                        maxLength={memoMaxLength}
                        value={memo}
                        onChange={event => changeRoutineInfo('memo', event.target.value)}
                        placeholder="내용을 입력하세요"
                        className={`select-text ${textareaFieldClassName} ${textareaBorderClassName}`}
                    />
                </section>

                <section className="mt-[20px]">
                    <h2 className="flex items-center gap-[4px] pl-[10.34px] whitespace-nowrap">
                        <span className={`font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>구성 운동</span>
                        <span className={`font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{routineExercises.length}개</span>
                    </h2>
                    {routineExercises.length > 0 && (
                        <ul className="mt-[10px] flex flex-col gap-[8px]">
                            {routineExercises.map((routineExercise, index) => {
                                const isDragging = dragState !== null && dragState.index === index;
                                return (
                                    <li key={routineExercise.exercise.id} style={isDragging ? {transform: `translateY(${dragState.offset}px)`} : undefined} className={`flex h-[60px] items-center rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[16.67px] pl-[11.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none ${isDragging ? 'relative z-[1]' : ''}`}>
                                        <span className={`flex h-[24px] min-w-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-surface-canvas)] px-[8px] font-extrabold dark:bg-[var(--prot-dark-background-secondary)] ${captionClassName} ${secondaryTextClassName}`}>{index + 1}</span>
                                        <span className="ml-[10px] flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-brand-primary-alpha-4)] p-[8px] dark:bg-[var(--prot-dark-brand-tint)]">
                                            <Img className="flex-none" src="/images/trainer-routines/icon_dumbbell_brand.svg" width={16} height={16} alt=""/>
                                        </span>
                                        <span className="ml-[10px] flex min-w-0 flex-1 flex-col self-start pt-[11.34px]">
                                            <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{routineExercise.exercise.name}</span>
                                            <span className={`-mt-[1.34px] truncate font-normal ${captionClassName} ${secondaryTextClassName}`}>{formatRoutineExerciseDetail(routineExercise)}</span>
                                        </span>
                                        <span
                                            role="button"
                                            aria-label={`${routineExercise.exercise.name} 순서 바꾸기`}
                                            onPointerDown={event => startDrag(event, index)}
                                            onPointerMove={moveDrag}
                                            onPointerUp={endDrag}
                                            onPointerCancel={endDrag}
                                            className="-my-[8px] -mr-[8px] ml-[4px] flex flex-none cursor-grab touch-none flex-col gap-[2px] p-[8px]"
                                        >
                                            <span className="h-[1.5px] w-[14px] rounded-[var(--prot-shared-cornerradius-2,2px)] bg-[var(--prot-color-text-muted)] dark:bg-[var(--prot-dark-text-secondary)]"/>
                                            <span className="h-[1.5px] w-[14px] rounded-[var(--prot-shared-cornerradius-2,2px)] bg-[var(--prot-color-text-muted)] dark:bg-[var(--prot-dark-text-secondary)]"/>
                                            <span className="h-[1.5px] w-[14px] rounded-[var(--prot-shared-cornerradius-2,2px)] bg-[var(--prot-color-text-muted)] dark:bg-[var(--prot-dark-text-secondary)]"/>
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    <Link href={`/trainer/users/${centerUserId}/routines/new/exercises`} className="mt-[8px] flex h-[42.67px] w-full items-center justify-center rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-primary)]">+ 운동 추가</Link>
                    <Link href={`/trainer/users/${centerUserId}/routines/new/library`} className={libraryButtonClassName}>+ 기구 라이브러리에서 추가</Link>
                </section>

                <section className="mt-[20px]">
                    <h2 className={sectionTitleClassName}>반복 / 알림</h2>
                    <div className={`mt-[8px] px-[13.66px] pt-[13.66px] pb-[25.67px] ${cardClassName}`}>
                        <div className={`h-[69.33px] pt-[7px] ${fieldDividerClassName}`}>
                            <p id={repeatLabelId} className={`font-bold ${captionClassName} ${secondaryTextClassName}`}>반복 요일</p>
                            <div role="group" aria-labelledby={repeatLabelId} className="mt-[6px] flex gap-[5px]">
                                {WeekdayDays.map(weekday => {
                                    const isSelected = repeatWeekdays.includes(weekday);
                                    return (
                                        <button key={weekday} type="button" aria-pressed={isSelected} aria-label={FormatWeekday[weekday]} onClick={() => toggleRepeatWeekday(weekday)} className={`${weekdayChipClassName} ${isSelected ? selectedWeekdayChipClassName : otherChipClassName}`}>
                                            {FormatWeekday[weekday].charAt(0)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="mt-[12.01px] flex h-[22px] items-center">
                            <span id={alarmLabelId} className={`min-w-0 flex-1 font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>시작 알림</span>
                            <label className={`relative flex-none font-bold whitespace-nowrap ${bodySmallClassName} ${isStartAlarmOn ? primaryTextClassName : 'text-[color:var(--prot-color-text-muted)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>
                                {startAlarmTime}
                                <input
                                    type="time"
                                    aria-label="시작 알림 시각"
                                    value={startAlarmTime}
                                    onChange={event => event.target.value !== '' && changeRoutineInfo('startAlarmTime', event.target.value)}
                                    onClick={event => event.currentTarget.showPicker?.()}
                                    className="absolute -inset-y-[12px] -right-[3px] -left-[8px] cursor-pointer opacity-0"
                                />
                            </label>
                            <button type="button" role="switch" aria-checked={isStartAlarmOn} aria-labelledby={alarmLabelId} disabled={repeatWeekdays.length === 0} onClick={() => changeRoutineInfo('isStartAlarmOn', !isStartAlarmOn)} className="relative ml-[7px] flex-none cursor-pointer rounded-full touch-target disabled:cursor-default disabled:opacity-40">
                                <SwitchTrack isOn={isStartAlarmOn} size="xsmall"/>
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            <div className={`flex h-[calc(86px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[12px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" disabled={!canSaveDraft} onClick={() => saveMutation.mutate(true)} className={`h-[52px] w-[132.35px] flex-none ${canSaveDraft ? secondaryButtonClassName : disabledPrimaryButtonClassName} ${labelClassName}`}>임시저장</button>
                {canSave ? (
                    <button type="button" onClick={() => saveMutation.mutate(false)} className={saveButtonClassName}>저장하기</button>
                ) : (
                    <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>저장하기</button>
                )}
            </div>
            <TrainerDialog {...dialogProps}/>
        </>
    );
}
