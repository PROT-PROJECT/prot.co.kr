'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import Toast, {useToast} from "@/components/app/Toast";
import ExerciseRecordValue from "@/components/trainer/ExerciseRecordValue";
import LessonRecordChoiceSheet from "@/components/trainer/LessonRecordChoiceSheet";
import LessonRecordConfirmSheet from "@/components/trainer/LessonRecordConfirmSheet";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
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

/*
 * 트레이너앱 지난 수업 일지 작성. Figma 수정본 지난 수업 일지 · 실제 수업 확인 및 작성(1005:7936, 다크 1005:8028), 다음 회원 및 기존 완료 기록(1005:8120, 다크 1005:8195)
 * 작성할 수업 선택에서 고른 수업(주소 lesson_ids)을 순서대로 한 수업씩 쓴다. 지금 몇 번째인지는 주소 step, 저장한 수업은 주소 saved_ids 에 둔다 (새로고침해도 이어서 쓴다)
 * 수업 값은 GET /api/trainer/lessons/{id} (useTrainerLessonQuery)
 *   예약 시간이 끝나도록 시작하지 않은 수업(SCHEDULED)은 들어오자마자 진행 여부를 고르는 시트(LessonRecordChoiceSheet)를 띄우고, 진행한 수업을 고르면 진행 확인 시트(LessonRecordConfirmSheet)를 띄운다. 확인하면 '이 수업을 실제로 진행했어요' 카드와 실제 수업 시간 [수정]이 보인다
 *   앱에서 시작하고 끝낸 수업은 '수업 완료' 칩과 기록된 수업 시간, '이미 완료한 수업이라 일지만 작성해요.' 카드다
 * 운동 기록은 일지 운동 행(journal.exercises)이고 오른쪽 수치는 대표 기록(best_set: 수업일지에서 고친 값, 없으면 가장 무거운 세트)의 무게와 횟수다. 운동이 없으면 '이 수업에서 진행한 운동을 추가하세요.' 다
 *   [운동 추가]는 Figma 에 지난 수업에 운동을 더하는 화면이 없어 회원 일지 작성의 운동추가, 세트 설정 화면을 그대로 쓴다 (사용자 지시 12-08, 정해야할것 트레이너-18)
 *     운동추가(/trainer/lessons/records/write/{수업 id}/exercises)에서 고른 운동의 세트별 무게, 횟수를 세트 설정에서 넣고 저장하면 바로 일지에 더해져 운동 기록 줄에 보인다
 *     이 화면으로 돌아올 때마다 고르던 운동을 비워 매번 처음부터 고른다. 진행을 확인하기 전에는 일지가 없어 누를 수 없다. 더한 운동을 빼는 동작은 없다
 *   운동을 추가하러 갔다 돌아와도 쓰던 총평이 남게 총평은 지난 수업 일지 작성 흐름이 같이 쓰는 LessonRecordDraftProvider 에 둔다
 * 수업 총평은 꼭 쓴다 (오늘 총평과 같은 300자). 비어 있거나 진행을 확인하지 않은 수업은 저장 버튼을 누를 수 없다
 * [임시저장]: POST journal-drafts 뒤 알림 '임시저장했어요' 를 띄우고 이 화면에 머문다 (기존 수업일지 작성처럼 내역 시트는 열지 않는다)
 *   임시저장한 수업(목록의 임시저장)을 열면 총평 칸을 가장 최근 임시저장 글로 채운다
 * [저장하고 다음 수업], 마지막 수업은 [일지 저장]: PATCH journal (review, send 0) 으로 저장만 하고 회원에게는 보내지 않는다. 다음 수업으로 가고, 마지막이면 기록 완료로 간다
 *   하나도 저장하지 않고 마지막 수업까지 건너뛰면 작성할 수업 선택으로 돌아간다 (이전 화면)
 * 다음 수업을 받는 동안에는 앞 수업 값이 남지 않게(QueryProvider 의 keepPreviousData) 자리를 그린다
 *   다음 수업 아래 안내는 앞 수업을 저장했으면 '첫 번째 일지는 저장됐어요.' 처럼 몇 번째 일지를 저장했는지 쓰고, 저장 없이 건너뛰었으면 첫 안내 그대로다
 * 시간 사이 긴 줄표는 ' - ' 로 쓰고(연동-6), Figma 가운뎃점으로 나눈 날짜와 예약 시간은 쉼표 없이 '5월 12일 14:00 - 15:00 예약' 으로 잇는다 (사용자 지시 12-07)
 */

// '첫 번째', '두 번째' ... (열 번째 뒤로는 '11번째')
const ordinalWords = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const formatOrdinal = (count) => (count <= ordinalWords.length ? `${ordinalWords[count - 1]} 번째` : `${count}번째`);

// 실제 수업 확인 카드. 진행을 확인하지 않은 수업은 예약 시간과 [진행 확인]을, 확인한 수업은 실제 수업 시간과 [수정]을, 앱에서 끝낸 수업은 수업 완료 칩을 그린다
function LessonStateCard({lesson, isBusy, onOpenConfirm}) {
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
                <button type="button" aria-haspopup="dialog" aria-busy={isBusy} disabled={isBusy} onClick={onOpenConfirm} className={`${quietButtonClassName} disabled:cursor-default disabled:opacity-40`}>{isConfirmed ? '수정' : '진행 확인'}</button>
            </div>
        </section>
    );
}

// 수업 하나의 작성 칸. lesson: 트레이너 수업 상세, stepLabel: '1 / 2', notice: 아래 안내, isLast: 마지막 수업인지
// onSkip: 건너뛰기, onSaved: 저장한 뒤
function LessonRecordForm({lesson, stepLabel, notice, isLast, onSkip, onSaved}) {
    const queryClient = useQueryClient();
    const reviewId = useId();
    const toast = useToast();
    const isUnconfirmed = lesson.status === LessonStatus.SCHEDULED;
    const {reviews, changeReview, clearJournalExercises} = useLessonRecordDraft();
    // 이 흐름에서 고친 적 없는 수업은 저장된 총평으로 채운다
    const review = reviews[lesson.id] ?? (lesson.journal === null ? '' : lesson.journal.review ?? '');
    const setReview = (nextReview) => changeReview(lesson.id, nextReview);
    // 이 화면으로 돌아올 때마다 운동 추가에서 고르던 운동을 비운다. 운동 추가는 매번 처음부터 고르고, 저장한 뒤 앞으로 가기로 세트 설정이 다시 열려도 같은 세트를 또 더할 수 없다
    useEffect(() => {
        clearJournalExercises(lesson.id);
    }, [lesson.id]);
    const [isReviewFocused, setIsReviewFocused] = useState(false);
    // 임시저장만 있고 저장한 총평이 없는 수업은 가장 최근 임시저장 글로 칸을 채운다 (한 번만, 그 전에 쓴 글이 있으면 두고)
    const hasDraftToLoad = lesson.journal !== null && lesson.journal.drafts_count > 0 && lesson.journal.review === null;
    const {data: latestDraft} = useQuery({
        queryKey: [...trainerLessonQueryKey(lesson.id), 'latest-journal-draft'],
        queryFn: () => trainerLessonsApi.journalDrafts(lesson.id, {per_page: 1}).then(response => response.data.data[0]),
        enabled: hasDraftToLoad,
        staleTime: 0,
    });
    const [isDraftLoaded, setIsDraftLoaded] = useState(false);
    // 불러온 임시저장의 운동 행 값 [{id, comment, weight, reps}]. 수업일지 작성에서 임시저장한 운동 코멘트와 무게, 횟수다 (불러오지 않았으면 null)
    // 이 화면은 총평만 고쳐서, 저장과 임시저장에 그대로 실어 보내야 임시저장한 운동 값이 빠지지 않는다
    const [draftExercises, setDraftExercises] = useState(null);
    useEffect(() => {
        if (latestDraft === undefined || isDraftLoaded) return;
        setIsDraftLoaded(true);
        // 이 흐름에서 총평을 고친 적이 없을 때만 채운다 (운동 추가에 다녀와 화면이 다시 그려져도 쓰거나 지운 총평을 덮지 않는다)
        if (reviews[lesson.id] === undefined) setReview(latestDraft.content.review ?? '');
        setDraftExercises(latestDraft.content.exercises ?? null);
    }, [latestDraft, isDraftLoaded]);
    const journalParams = draftExercises === null ? {review} : {review, exercises: draftExercises};
    // 진행을 확인하지 않은 수업은 들어오자마자 진행 여부를 고르는 시트를 띄운다 ('choice' 진행 여부, 'time' 실제 수업 시간)
    const [sheet, setSheet] = useState(isUnconfirmed ? 'choice' : null);
    const router = useRouter();
    const {openDialog, dialogProps} = useTrainerDialog();
    const canSave = !isUnconfirmed && review.trim() !== '';

    // 저장한 수업 값을 먼저 캐시에 넣고 옮긴다 (기록 완료가 저장 전 값으로 그려지지 않게)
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

    // 진행 확인을 저장하면 받은 수업으로 화면을 바꾸고, 수업 상태가 끝남으로 바뀌어 수업 목록(홈 오늘의 일정, 전체일정, PT 내역)과 기록 목록도 다시 받는다
    // 끝난 수업은 이번달 PT 수와 예상 정산, 회원 상세(남은 횟수, PT 내역), 홈 요약에도 들어가서 수업 종료(LessonEndBar)처럼 그 값도 다시 받는다
    const noShowMutation = useMutation({
        // 붙잡아 둔 요청이 나중에 '진행한 수업' 확인과 겹치지 않게 바로 보낸다
        networkMode: 'always',
        mutationFn: (isLateCancel) => trainerLessonConfirmationsApi[isLateCancel ? 'lateCancel' : 'noShow'](lesson.id).then(response => response.data.data),
        onMutate: () => lesson.pt_ticket?.remaining_count,
        onSuccess: (noShowLesson, isLateCancel, remainingBefore) => {
            queryClient.invalidateQueries({queryKey: ['trainer']});
            openDialog({
                title: isLateCancel ? '기한 후 취소로 기록했어요' : '노쇼로 기록했어요',
                // 트레이너 응답으로는 앱 연결 여부를 알 수 없어 알림을 보냈다고 단정하지 않는다
                description: `남은 PT ${remainingBefore ?? '-'}회 → ${noShowLesson.pt_ticket?.remaining_count ?? '-'}회\n앱을 쓰는 회원에게는 차감 알림이 가요.`,
                confirmLabel: '차감 내역 보기',
                onConfirm: () => router.replace(`/trainer/mypage/confirmations?lesson_id=${lesson.id}`),
                cancelLabel: '수업 확인 현황',
                onCancel: () => router.replace('/trainer/mypage/confirmations'),
                onDismiss: onSkip,
            });
        },
    });
    const confirmNoShow = () => {
        setSheet(null);
        openDialog({
            title: '노쇼로 처리할까요?',
            description: `${lesson.center_user.name} 회원의 이용권에서 1회를 차감해요.\n앱을 쓰는 회원에게는 알림이 가요.`,
            confirmLabel: '노쇼 처리하기',
            onConfirm: () => noShowMutation.mutate(false),
            cancelLabel: '취소',
            onCancel: () => setSheet('choice'),
            onDismiss: () => setSheet('choice'),
        });
    };
    const confirmLateCancel = () => {
        setSheet(null);
        openDialog({
            title: '기한 후 취소로 처리할까요?',
            description: `${lesson.center_user.name} 회원의 이용권에서 1회를 차감해요.\n앱을 쓰는 회원에게는 알림이 가요.`,
            confirmLabel: '기한 후 취소 처리하기',
            onConfirm: () => noShowMutation.mutate(true),
            cancelLabel: '취소',
            onCancel: () => setSheet('choice'),
            onDismiss: () => setSheet('choice'),
        });
    };
    const handleConfirmed = (confirmedLesson) => {
        setSheet(null);
        queryClient.setQueryData(trainerLessonQueryKey(lesson.id), confirmedLesson);
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => query.queryKey[2] !== lesson.id});
        queryClient.invalidateQueries({queryKey: lessonRecordsQueryKey});
        queryClient.invalidateQueries({queryKey: ['trainer', 'users']});
        queryClient.invalidateQueries({queryKey: ['trainer', 'home']});
        queryClient.invalidateQueries({queryKey: ['trainer', 'settlement']});
    };

    const exercises = lesson.journal === null ? [] : lesson.journal.exercises;
    // 운동 기록 줄은 불러온 임시저장에서 고친 무게, 횟수가 있으면 그 값을 보인다 (저장하면 그 값이 된다)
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

                <LessonStateCard lesson={lesson} isBusy={noShowMutation.isPending} onOpenConfirm={() => setSheet(isUnconfirmed ? 'choice' : 'time')}/>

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
                    {/* 비어 있을 때는 Figma 입력칸(1005:8120)처럼 낮은 칸, 쓰는 중이거나 쓴 뒤에는 글자 수가 붙은 칸(1005:7936)이다. 쓰는 동안만 빨간 테두리다 */}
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

                <p className={`text-center font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>건강정보는 여기에 적지 마세요.</p>
            </main>

            <LessonRecordBottomBar notice={notice}>
                {/* 총평이 비어 있으면 서버 문구('저장할 내용이 없습니다.')가 알림으로 뜬다 (기존 수업일지 작성과 같다). 진행을 확인하기 전에는 일지가 없어 누를 수 없다 */}
                <button type="button" onClick={() => draftMutation.mutate()} disabled={isUnconfirmed || draftMutation.isPending} className={`w-[120px] ${recordSecondaryButtonClassName}`}>임시저장</button>
                {canSave ? (
                    <button type="button" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || saveMutation.isSuccess} className={recordPrimaryButtonClassName}>{isLast ? '일지 저장' : '저장하고 다음 수업'}</button>
                ) : (
                    <button type="button" disabled className={recordDisabledButtonClassName}>{isLast ? '일지 저장' : '저장하고 다음 수업'}</button>
                )}
            </LessonRecordBottomBar>

            <Toast toast={toast} className="bottom-[calc(136px+env(safe-area-inset-bottom))]"/>

            <LessonRecordChoiceSheet
                isOpen={sheet === 'choice'}
                onClose={() => setSheet(null)}
                lesson={lesson}
                onRecord={() => setSheet('time')}
                onLateCancel={confirmLateCancel}
                onNoShow={confirmNoShow}
            />
            <LessonRecordConfirmSheet
                isOpen={sheet === 'time'}
                onClose={() => setSheet(null)}
                lesson={lesson}
                userName={lesson.center_user.name}
                onSkip={isUnconfirmed ? onSkip : undefined}
                onConfirmed={handleConfirmed}
            />
            {/* 시간 시트가 열려 있어도 결과 창이 위에 오게 마지막에 둔다 */}
            <TrainerDialog {...dialogProps}/>
        </>
    );
}

// 받기 전 자리. 회원 이름, 예약 줄, 카드 자리를 같은 크기의 상자로 그린다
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

    // 다음 수업으로 가거나, 마지막이면 저장한 일지가 있을 때 기록 완료로 간다. 수업 사이와 기록 완료로는 기록을 바꿔서 옮긴다
    // 하나도 저장하지 않았으면 이 화면으로 들어온 작성할 수업 선택으로 돌아간다 (같은 화면이 기록에 두 번 쌓이지 않게)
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

    // 주소에 고른 수업이 없으면(직접 연 주소) 작성할 수업 선택으로 보낸다
    useEffect(() => {
        if (lessonId === undefined) router.replace(LESSON_RECORDS_PATH);
    }, [lessonId, router]);

    if (lessonId === undefined) return null;
    // 불러오기 실패 문구(본인 수업이 아닙니다 등)는 axiosInstance 가 띄운다. 다음 수업을 받는 동안 남은 앞 수업 값(isPlaceholderData)은 그리지 않는다
    if (lesson === undefined || isPlaceholderData) return isError ? null : <LessonRecordWriteSkeleton/>;

    // 앞 수업을 저장했으면 몇 번째 일지를 저장했는지, 아니면 첫 안내다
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
