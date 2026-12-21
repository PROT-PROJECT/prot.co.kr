'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import Toast, {useToast} from "@/components/app/Toast";
import ExerciseRecordValue from "@/components/trainer/ExerciseRecordValue";
import LessonRecordConfirmSheet from "@/components/trainer/LessonRecordConfirmSheet";
import {useLessonRecordDraft} from "@/components/trainer/LessonRecordDraftProvider";
import {
    LessonRecordBottomBar,
    LessonRecordCheckbox,
    brandChipClassName,
    parseLessonIds,
    bodySmallClassName,
    captionClassName,
    primaryTextClassName,
    quietButtonClassName,
    recordCardClassName,
    recordContentClassName,
    recordDisabledButtonClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
    secondaryTextClassName,
    titleSmallClassName,
} from "@/components/trainer/LessonRecordParts";
import {characterCountClassName} from "@/components/trainer/trainerClassNames";
import {lessonRecordsQueryKey} from "@/components/trainer/LessonRecordSelect";
import {LessonStatus} from "@/enums/statuses";
import useGoBack from "@/hooks/useGoBack";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_JOURNAL_REVIEW_MAX_LENGTH, LESSON_RECORD_WRITE_PATH, LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatActualEndTime, formatBookingTimeRange, formatMonthDay, formatTime, toDraftRecordMap} from "@/lib/util/utils";

const ordinalWords = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const formatOrdinal = (count) => (count <= ordinalWords.length ? `${ordinalWords[count - 1]} 번째` : `${count}번째`);

function LessonStateCard({lesson, onOpenConfirm}) {
    if (lesson.status === LessonStatus.COMPLETED && lesson.confirmed_at === null) {
        return (
            <section className={`flex flex-col gap-[10px] ${recordCardClassName}`}>
                <span className={`self-start ${brandChipClassName}`}>수업 완료</span>
                <p className={`font-semibold whitespace-pre ${bodySmallClassName} ${primaryTextClassName}`}>{`기록된 수업 시간   ${formatTime(lesson.started_at)} - ${formatActualEndTime(lesson.started_at, lesson.ended_at)}`}</p>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>이미 완료한 수업이라 일지만 작성해요.</p>
            </section>
        );
    }

    const isConfirmed = lesson.confirmed_at !== null;

    return (
        <section className={`flex flex-col gap-[10px] ${recordCardClassName}`}>
            <div className="flex items-center gap-[8px]">
                <LessonRecordCheckbox isChecked={isConfirmed}/>
                <p className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>이 수업을 실제로 진행했어요</p>
            </div>
            <div className="flex items-center justify-between gap-[8px]">
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <p className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{isConfirmed ? '실제 수업 시간' : '예약 시간'}</p>
                    <p className={`font-semibold whitespace-pre ${bodySmallClassName} ${primaryTextClassName}`}>
                        {isConfirmed
                            ? `${formatMonthDay(lesson.started_at)}  ${formatTime(lesson.started_at)} - ${formatActualEndTime(lesson.started_at, lesson.ended_at)}`
                            : `${formatMonthDay(lesson.scheduled_started_at)}  ${formatBookingTimeRange(lesson)}`}
                    </p>
                </div>
                <button type="button" aria-haspopup="dialog" onClick={onOpenConfirm} className={quietButtonClassName}>{isConfirmed ? '수정' : '진행 확인'}</button>
            </div>
        </section>
    );
}

function LessonRecordForm({lesson, stepLabel, notice, isLast, onSkip, onSaved}) {
    const queryClient = useQueryClient();
    const reviewId = useId();
    const toast = useToast();
    const isUnconfirmed = lesson.status === LessonStatus.SCHEDULED;
    const {reviews, changeReview, clearJournalExercises} = useLessonRecordDraft();
    const review = reviews[lesson.id] ?? (lesson.journal === null ? '' : lesson.journal.review ?? '');
    const setReview = (nextReview) => changeReview(lesson.id, nextReview);
    useEffect(() => {
        clearJournalExercises(lesson.id);
    }, [lesson.id]);
    const [isReviewFocused, setIsReviewFocused] = useState(false);
    const hasDraftToLoad = lesson.journal !== null && lesson.journal.drafts_count > 0 && lesson.journal.review === null;
    const {data: latestDraft} = useQuery({
        queryKey: [...trainerLessonQueryKey(lesson.id), 'latest-journal-draft'],
        queryFn: () => trainerLessonsApi.journalDrafts(lesson.id, {per_page: 1}).then(response => response.data.data[0]),
        enabled: hasDraftToLoad,
        staleTime: 0,
    });
    const [isDraftLoaded, setIsDraftLoaded] = useState(false);
    const [draftExercises, setDraftExercises] = useState(null);
    useEffect(() => {
        if (latestDraft === undefined || isDraftLoaded) return;
        setIsDraftLoaded(true);
        if (reviews[lesson.id] === undefined) setReview(latestDraft.content.review ?? '');
        setDraftExercises(latestDraft.content.exercises ?? null);
    }, [latestDraft, isDraftLoaded]);
    const journalParams = draftExercises === null ? {review} : {review, exercises: draftExercises};
    const [isConfirmOpen, setIsConfirmOpen] = useState(isUnconfirmed);
    const canSave = !isUnconfirmed && review.trim() !== '';

    const saveMutation = useMutation({
        mutationFn: () => trainerLessonsApi.updateJournal(lesson.id, {...journalParams, send: 0}).then(response => response.data.data),
        onSuccess: (savedLesson) => {
            queryClient.setQueryData(trainerLessonQueryKey(lesson.id), savedLesson);
            onSaved();
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: lessonRecordsQueryKey}),
            ]);
        },
    });

    const draftMutation = useMutation({
        mutationFn: () => trainerLessonsApi.storeJournalDraft(lesson.id, journalParams),
        onSuccess: () => {
            toast.show('임시저장했어요');
            return Promise.all([
                queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(lesson.id)}),
                queryClient.invalidateQueries({queryKey: lessonRecordsQueryKey}),
            ]);
        },
    });

    const handleConfirmed = (confirmedLesson) => {
        setIsConfirmOpen(false);
        queryClient.setQueryData(trainerLessonQueryKey(lesson.id), confirmedLesson);
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => query.queryKey[2] !== lesson.id});
        queryClient.invalidateQueries({queryKey: lessonRecordsQueryKey});
        queryClient.invalidateQueries({queryKey: ['trainer', 'users']});
        queryClient.invalidateQueries({queryKey: ['trainer', 'home']});
        queryClient.invalidateQueries({queryKey: ['trainer', 'settlement']});
    };

    const exercises = lesson.journal === null ? [] : lesson.journal.exercises;
    const draftRecordMap = draftExercises === null ? {} : toDraftRecordMap(draftExercises, exercises);
    const isReviewActive = isReviewFocused || review !== '';

    return (
        <>
            <main className={`${recordContentClassName} gap-[16px]`}>
                <div className="flex flex-col gap-[5px]">
                    <div className="flex items-center justify-between gap-[12px]">
                        <h2 className={`flex min-w-0 font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{lesson.center_user.name}</span>
                            <span className="flex-none whitespace-pre"> 회원</span>
                        </h2>
                        <span className={brandChipClassName}>{stepLabel}</span>
                    </div>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)} 예약`}</p>
                </div>

                <LessonStateCard lesson={lesson} onOpenConfirm={() => setIsConfirmOpen(true)}/>

                <section className="flex flex-col gap-[8px]">
                    <div className="flex items-center justify-between">
                        <h3 className={`font-bold ${titleSmallClassName} ${primaryTextClassName}`}>운동 기록</h3>
                        {isUnconfirmed ? (
                            <button type="button" disabled className={`${quietButtonClassName} disabled:text-[#7a7a7a] dark:disabled:text-[#999]`}>운동 추가</button>
                        ) : (
                            <Link href={`${LESSON_RECORD_WRITE_PATH}/${lesson.id}/exercises`} className={quietButtonClassName}>운동 추가</Link>
                        )}
                    </div>
                    <div className={`flex flex-col gap-[12px] ${recordCardClassName}`}>
                        {exercises.length === 0 ? (
                            <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>이 수업에서 진행한 운동을 추가하세요.</p>
                        ) : exercises.map(exercise => (
                            <div key={exercise.id} className="flex items-center justify-between gap-[12px]">
                                <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                    <p className={`truncate font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{exercise.exercise.name}</p>
                                    <p className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{`${exercise.sets.length}세트`}</p>
                                </div>
                                <ExerciseRecordValue record={draftRecordMap[exercise.id] ?? exercise.best_set}/>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="flex flex-col gap-[8px]">
                    <label htmlFor={reviewId} className={`font-bold ${titleSmallClassName} ${primaryTextClassName}`}>수업 총평</label>
                    <div className={`flex flex-col gap-[6px] border bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${isReviewActive ? 'min-h-[96px] rounded-[15.412px] px-[16px] py-[12px]' : 'min-h-[62px] rounded-[18px] p-[16px]'} ${isReviewFocused ? 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]' : 'border-[var(--prot-color-border-default)] dark:border-[var(--prot-dark-surface-selected)]'}`}>
                        <textarea
                            id={reviewId}
                            value={review}
                            maxLength={LESSON_JOURNAL_REVIEW_MAX_LENGTH}
                            onChange={event => setReview(event.target.value)}
                            onFocus={() => setIsReviewFocused(true)}
                            onBlur={() => setIsReviewFocused(false)}
                            placeholder="내용을 입력하세요"
                            rows={isReviewActive ? 2 : 1}
                            className={`field-sizing-content w-full resize-none bg-transparent font-normal outline-none select-text ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-secondary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                        />
                        {isReviewActive && <p className={characterCountClassName}>{`${review.length} / ${LESSON_JOURNAL_REVIEW_MAX_LENGTH}`}</p>}
                    </div>
                </section>
            </main>

            <LessonRecordBottomBar notice={notice}>
                <button type="button" onClick={() => draftMutation.mutate()} disabled={isUnconfirmed || draftMutation.isPending} className={`w-[120px] ${recordSecondaryButtonClassName}`}>임시저장</button>
                {canSave ? (
                    <button type="button" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || saveMutation.isSuccess} className={recordPrimaryButtonClassName}>{isLast ? '일지 저장' : '저장하고 다음 수업'}</button>
                ) : (
                    <button type="button" disabled className={recordDisabledButtonClassName}>{isLast ? '일지 저장' : '저장하고 다음 수업'}</button>
                )}
            </LessonRecordBottomBar>

            <Toast toast={toast} className="bottom-[calc(136px+env(safe-area-inset-bottom))]"/>

            <LessonRecordConfirmSheet
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                lesson={lesson}
                userName={lesson.center_user.name}
                onSkip={isUnconfirmed ? onSkip : undefined}
                onConfirmed={handleConfirmed}
            />
        </>
    );
}

function LessonRecordWriteSkeleton() {
    return (
        <div aria-busy="true" className={`${recordContentClassName} gap-[16px]`}>
            <div className="flex flex-col gap-[5px]">
                <Skeleton className="my-[4px] h-[24px] w-[120px] rounded-[6px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[160px] rounded-[4px]"/>
            </div>
            <Skeleton className="h-[104px] w-full rounded-[16px]"/>
        </div>
    );
}

export default function LessonRecordWrite() {
    const router = useRouter();
    const goBack = useGoBack(LESSON_RECORDS_PATH);
    const searchParams = useSearchParams();
    const lessonIds = parseLessonIds(searchParams.get('lesson_ids'));
    const savedIds = parseLessonIds(searchParams.get('saved_ids'));
    const step = Number(searchParams.get('step') ?? 1);
    const lessonId = lessonIds[step - 1];
    const {data: lesson, isError, isPlaceholderData} = useTrainerLessonQuery(lessonId, {enabled: lessonId !== undefined});

    const moveNext = (nextSavedIds) => {
        if (step < lessonIds.length) {
            router.replace(`${LESSON_RECORD_WRITE_PATH}?lesson_ids=${lessonIds.join(',')}&step=${step + 1}&saved_ids=${nextSavedIds.join(',')}`);
            return;
        }
        if (nextSavedIds.length > 0) {
            router.replace(`${LESSON_RECORDS_PATH}/done?lesson_ids=${nextSavedIds.join(',')}`);
            return;
        }
        goBack();
    };

    if (lessonId === undefined) return null;
    if (lesson === undefined || isPlaceholderData) return isError ? null : <LessonRecordWriteSkeleton/>;

    const previousLessonId = lessonIds[step - 2];
    const notice = previousLessonId !== undefined && savedIds.includes(previousLessonId)
        ? `${formatOrdinal(savedIds.length)} 일지는 저장됐어요.`
        : '이 일지는 저장한 뒤 회원에게 따로 보낼 수 있어요.';

    return (
        <LessonRecordForm
            key={lesson.id}
            lesson={lesson}
            stepLabel={`${step} / ${lessonIds.length}`}
            notice={notice}
            isLast={step === lessonIds.length}
            onSkip={() => moveNext(savedIds)}
            onSaved={() => moveNext([...savedIds, lesson.id])}
        />
    );
}
