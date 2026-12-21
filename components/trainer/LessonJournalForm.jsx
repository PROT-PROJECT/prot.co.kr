'use client';

import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import {WorkoutRecordAdjustCard} from "@/components/app/WorkoutSetInput";
import ExerciseRecordValue from "@/components/trainer/ExerciseRecordValue";
import JournalLinkSheet from "@/components/trainer/JournalLinkSheet";
import LinkPreviewCard from "@/components/app/LinkPreviewCard";
import LessonDraftSheet from "@/components/trainer/LessonDraftSheet";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, characterCountClassName, headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import useTrainerLinkPreviewQuery from "@/hooks/useTrainerLinkPreviewQuery";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_JOURNAL_REVIEW_MAX_LENGTH} from "@/lib/util/constants";
import {toDraftRecordMap} from "@/lib/util/utils";

const COMMENT_MAX_LENGTH = 300;

const modes = {
    new: {title: '수업 일지 작성', submitLabel: '수업일지 보내기'},
    edit: {title: '수업 일지 수정', submitLabel: '수정 후 보내기'},
};

const exerciseListClassName = 'mt-[10px] overflow-hidden rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const exerciseItemClassName = 'border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const submitButtonClassName = `flex h-[52px] cursor-pointer min-w-0 flex-1 items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

const reviewTitleClassName = `block font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

const toCommentMap = (exercises) => Object.fromEntries(exercises.map(exercise => [exercise.id, exercise.comment ?? '']));

const getStartRecord = (exercise, routine) => {
    if (exercise.best_set !== null) return exercise.best_set;

    const routineExercise = routine === null ? undefined : routine.routine_exercises.find(routineExercise => routineExercise.id === exercise.routine_exercise_id);
    const heaviestSet = routineExercise === undefined ? undefined : [...routineExercise.routine_sets].sort((first, second) => second.weight - first.weight || second.reps - first.reps)[0];
    return heaviestSet === undefined ? {weight: 0, reps: 0} : {weight: heaviestSet.weight, reps: heaviestSet.reps};
};

export default function LessonJournalForm({lessonId, mode}) {
    const {data: lesson, isError, isFetchedAfterMount} = useTrainerLessonQuery(lessonId);
    const journalHref = `/trainer/lessons/${lessonId}/journal`;

    if (isError) return <JournalHeader title={modes[mode].title} journalHref={journalHref}/>;
    if (lesson === undefined || (mode === 'edit' && !isFetchedAfterMount)) return <LessonJournalFormSkeleton mode={mode} journalHref={journalHref}/>;

    return <LessonJournalFields lesson={lesson} lessonId={lessonId} mode={mode} journalHref={journalHref}/>;
}

function JournalHeader({title, journalHref, children}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
            <BackButton icon="close" fallbackHref={journalHref} className="mt-[1.67px]"/>
            <h1 className={`font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>{title}</h1>
            {children}
        </header>
    );
}

function LessonJournalFields({lesson, lessonId, mode, journalHref}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {title, submitLabel} = modes[mode];
    const {journal} = lesson;
    const exercises = journal === null ? [] : journal.exercises;
    const [expandedIds, setExpandedIds] = useState(exercises.length > 0 ? [exercises[0].id] : []);
    const [comments, setComments] = useState(() => (mode === 'edit' ? toCommentMap(exercises) : {}));
    const [records, setRecords] = useState({});
    const [review, setReview] = useState(mode === 'edit' && journal !== null ? journal.review ?? '' : '');
    const [linkUrl, setLinkUrl] = useState(mode === 'edit' && journal !== null ? journal.link_url : null);
    const [isDraftSheetOpen, setIsDraftSheetOpen] = useState(false);
    const [isLinkSheetOpen, setIsLinkSheetOpen] = useState(false);
    const reviewInputId = useId();
    const reviewTitleId = useId();
    const goBackToJournal = useGoBack(journalHref);

    const toggleExercise = (exerciseId) => {
        setExpandedIds(ids => ids.includes(exerciseId) ? ids.filter(id => id !== exerciseId) : [...ids, exerciseId]);
    };

    const changeComment = (exerciseId, comment) => {
        setComments(currentComments => ({...currentComments, [exerciseId]: comment}));
    };

    const getAdjustedRecord = (exercise) => records[exercise.id] ?? getStartRecord(exercise, journal.routine);

    const changeRecord = (exercise, field, value) => {
        setRecords(currentRecords => ({...currentRecords, [exercise.id]: {...(currentRecords[exercise.id] ?? getStartRecord(exercise, journal.routine)), [field]: value}}));
    };

    const toJournalParams = () => ({
        review: review.trim(),
        exercises: exercises.map(exercise => ({id: exercise.id, comment: (comments[exercise.id] ?? '').trim() || null, ...records[exercise.id]})),
        link_url: linkUrl,
    });

    const submitMutation = useMutation({
        mutationFn: () => trainerLessonsApi.updateJournal(lessonId, toJournalParams()),
        onSuccess: (response) => {
            queryClient.setQueryData(trainerLessonQueryKey(lessonId), response.data.data);
            if (mode === 'edit') goBackToJournal();
            else router.replace(journalHref);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
            ]);
        },
    });

    const draftMutation = useMutation({
        mutationFn: () => trainerLessonsApi.storeJournalDraft(lessonId, toJournalParams()),
        onSuccess: () => {
            setIsDraftSheetOpen(true);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons', lessonId, 'journal-drafts']}),
                queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(lessonId), exact: true}),
            ]);
        },
    });

    const loadDraft = (draft) => {
        const draftComments = toCommentMap(draft.content.exercises);
        setComments(Object.fromEntries(exercises.map(exercise => [exercise.id, draftComments[exercise.id] ?? ''])));
        setRecords(toDraftRecordMap(draft.content.exercises, exercises));
        setReview(draft.content.review ?? '');
        if ('link_url' in draft.content) setLinkUrl(draft.content.link_url);
        setIsDraftSheetOpen(false);
    };

    const canSubmit = review.trim() !== '' && !submitMutation.isPending && !submitMutation.isSuccess;

    return (
        <div className="pb-[158px]">
            <JournalHeader title={title} journalHref={journalHref}>
                <button type="button" aria-label="임시저장 내역" aria-haspopup="dialog" aria-expanded={isDraftSheetOpen} onClick={() => setIsDraftSheetOpen(true)} className="relative mt-[0.56px] mr-[3px] size-[24px] cursor-pointer justify-self-end touch-target">
                    <ThemeImg className="absolute top-[1px] left-[1px]" src="/images/trainer-lessons/icon_history.svg" darkSrc="/images/trainer-lessons/icon_history_dark.svg" width={22} height={22} alt=""/>
                    {journal !== null && journal.drafts_count > 0 && <span className="absolute top-0 right-0 size-[8px] rounded-[106.907px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                </button>
            </JournalHeader>

            <main className="px-[20px]">
                <section className="mt-[21.11px]">
                    <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 기록</h2>
                    {exercises.length > 0 && (
                        <ul className={exerciseListClassName}>
                            {exercises.map(exercise => {
                                const isExpanded = expandedIds.includes(exercise.id);
                                const adjustedRecord = getAdjustedRecord(exercise);

                                return (
                                    <li key={exercise.id} className={exerciseItemClassName}>
                                        <button type="button" aria-expanded={isExpanded} onClick={() => toggleExercise(exercise.id)} className={`flex min-h-[50px] w-full cursor-pointer items-center gap-[8px] py-[12px] pr-[12px] pl-[14px] text-left ${isExpanded ? 'bg-[var(--prot-color-supporting-fff8f7)] dark:bg-[var(--prot-dark-brand-tint)]' : ''}`}>
                                            {isExpanded ? (
                                                <span className="flex size-[22px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                                    <ThemeImg className="flex-none" src="/images/user-trainers/icon_check.svg" darkSrc="/images/user-trainers/icon_check_dark.svg" width={12} height={12} alt=""/>
                                                </span>
                                            ) : (
                                                <span className="size-[22px] flex-none rounded-[22px] border border-[var(--prot-color-text-secondary)] dark:border-[var(--prot-dark-text-secondary)]"/>
                                            )}
                                            <span className={`min-w-0 flex-[1_0_0] truncate font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{exercise.exercise.name}</span>
                                            <ExerciseRecordValue record={records[exercise.id] ?? exercise.best_set}/>
                                            <ThemeImg
                                                className="flex-none"
                                                src={isExpanded ? '/images/trainer-lessons/icon_expand_up.svg' : '/images/trainer-lessons/icon_expand_down.svg'}
                                                darkSrc={isExpanded ? '/images/trainer-lessons/icon_expand_up_dark.svg' : '/images/trainer-lessons/icon_expand_down_dark.svg'}
                                                width={16}
                                                height={16}
                                                alt=""
                                            />
                                        </button>
                                        {isExpanded && (
                                            <div className="flex flex-col gap-[6px] px-[12px] pt-[8px] pb-[12px]">
                                                <WorkoutRecordAdjustCard
                                                    weight={adjustedRecord.weight}
                                                    reps={adjustedRecord.reps}
                                                    onWeightChange={weight => changeRecord(exercise, 'weight', weight)}
                                                    onRepsChange={reps => changeRecord(exercise, 'reps', reps)}
                                                />
                                                <textarea
                                                    aria-label={`${exercise.exercise.name} 코멘트`}
                                                    name={`comment-${exercise.id}`}
                                                    placeholder="코멘트를 입력하세요"
                                                    value={comments[exercise.id] ?? ''}
                                                    maxLength={COMMENT_MAX_LENGTH}
                                                    onChange={event => changeComment(exercise.id, event.target.value)}
                                                    className={`field-sizing-content block min-h-[56px] w-full resize-none rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] p-[12px] font-normal outline-none select-text text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] placeholder:text-[color:var(--prot-color-text-muted)] ${bodySmallClassName}`}
                                                />
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="mt-[20px]">
                    <label id={reviewTitleId} htmlFor={reviewInputId} className={reviewTitleClassName}>오늘 총평</label>
                    <label htmlFor={reviewInputId} className="mt-[12px] flex min-h-[96px] cursor-text flex-col gap-[6px] rounded-[15.412px] border-[0.963px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <textarea
                            id={reviewInputId}
                            aria-labelledby={reviewTitleId}
                            value={review}
                            maxLength={LESSON_JOURNAL_REVIEW_MAX_LENGTH}
                            onChange={event => setReview(event.target.value)}
                            className={`field-sizing-content block min-h-[48px] w-full resize-none bg-transparent font-normal outline-none select-text ${bodySmallClassName} ${primaryTextClassName}`}
                        />
                        <span className={characterCountClassName}>{`${review.length} / ${LESSON_JOURNAL_REVIEW_MAX_LENGTH}`}</span>
                    </label>
                </section>

                <JournalLinkField linkUrl={linkUrl} isSheetOpen={isLinkSheetOpen} onOpenSheet={() => setIsLinkSheetOpen(true)} onRemove={() => setLinkUrl(null)}/>
            </main>

            <div className={`flex h-[calc(88px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[14px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" aria-haspopup="dialog" aria-expanded={isDraftSheetOpen} disabled={draftMutation.isPending} onClick={() => draftMutation.mutate()} className={`h-[52px] w-[143.28px] flex-none disabled:cursor-default ${secondaryButtonClassName} ${labelClassName}`}>임시저장</button>
                {canSubmit ? (
                    <button type="button" onClick={() => submitMutation.mutate()} className={submitButtonClassName}>{submitLabel}</button>
                ) : (
                    <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>{submitLabel}</button>
                )}
            </div>

            <LessonDraftSheet lessonId={lessonId} isOpen={isDraftSheetOpen} onClose={() => setIsDraftSheetOpen(false)} onLoad={loadDraft}/>
            <JournalLinkSheet isOpen={isLinkSheetOpen} onClose={() => setIsLinkSheetOpen(false)} linkUrl={linkUrl} onAttach={setLinkUrl}/>
        </div>
    );
}

const linkActionButtonClassName = `relative h-[36px] touch-target px-[14px] ${secondaryButtonClassName} ${labelClassName}`;

function JournalLinkField({linkUrl, isSheetOpen, onOpenSheet, onRemove}) {
    const {preview} = useTrainerLinkPreviewQuery(linkUrl ?? '');

    return (
        <section className="mt-[20px]">
            <h2 className={reviewTitleClassName}>첨부 자료</h2>
            {linkUrl === null ? (
                <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`mt-[12px] flex h-[52px] w-full cursor-pointer items-center justify-center gap-[6px] rounded-[12px] border border-dashed border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] font-semibold dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${bodySmallClassName} ${primaryTextClassName}`}>
                    <ThemeImg className="flex-none" src="/images/trainer-journal-link/icon_link.svg" darkSrc="/images/trainer-journal-link/icon_link_dark.svg" width={18} height={18} alt=""/>
                    링크 첨부
                </button>
            ) : (
                <div className="mt-[12px] flex flex-col gap-[8px]">
                    <LinkPreviewCard preview={preview} isLink/>
                    <div className="flex justify-end gap-[8px]">
                        <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={linkActionButtonClassName}>바꾸기</button>
                        <button type="button" onClick={onRemove} className={linkActionButtonClassName}>삭제</button>
                    </div>
                </div>
            )}
        </section>
    );
}

function LessonJournalFormSkeleton({mode, journalHref}) {
    const {title, submitLabel} = modes[mode];

    return (
        <div aria-busy="true" className="pb-[158px]">
            <JournalHeader title={title} journalHref={journalHref}>
                <span className="relative mt-[0.56px] mr-[3px] size-[24px] justify-self-end">
                    <ThemeImg className="absolute top-[1px] left-[1px]" src="/images/trainer-lessons/icon_history.svg" darkSrc="/images/trainer-lessons/icon_history_dark.svg" width={22} height={22} alt=""/>
                </span>
            </JournalHeader>
            <main className="px-[20px]">
                <section className="mt-[21.11px]">
                    <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 기록</h2>
                    <Skeleton className="mt-[10px] h-[379px] rounded-[16px]"/>
                </section>
                <section className="mt-[20px]">
                    <p className={reviewTitleClassName}>오늘 총평</p>
                    <Skeleton className="mt-[12px] h-[96px] rounded-[15.412px]"/>
                </section>
                <section className="mt-[20px]">
                    <p className={reviewTitleClassName}>첨부 자료</p>
                    <Skeleton className="mt-[12px] h-[52px] rounded-[12px]"/>
                </section>
            </main>
            <div className={`flex h-[calc(88px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[14px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" disabled className={`h-[52px] w-[143.28px] flex-none cursor-default ${secondaryButtonClassName} ${labelClassName}`}>임시저장</button>
                <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>{submitLabel}</button>
            </div>
        </div>
    );
}
