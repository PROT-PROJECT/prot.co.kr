'use client';

import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import EmptyNotice from "@/components/app/EmptyNotice";
import ExerciseBestSet from "@/components/app/ExerciseBestSet";
import JournalAttachmentSection from "@/components/app/JournalAttachmentSection";
import PtReviewCard, {PtReviewCardSkeleton} from "@/components/app/PtReviewCard";
import PtSessionInfo from "@/components/app/PtSessionInfo";
import Skeleton from "@/components/app/Skeleton";
import Toast, {useToast} from "@/components/app/Toast";
import TrainerCommentBox, {TrainerCommentBoxSkeleton} from "@/components/app/TrainerCommentBox";
import {LessonRecordBottomBar, recordPrimaryButtonClassName} from "@/components/trainer/LessonRecordParts";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import useTrainerLinkPreviewQuery from "@/hooks/useTrainerLinkPreviewQuery";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatMonthDay, formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

const nameClassName = `truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const userCardClassName = `mt-[18px] mr-[20px] ml-[20.01px] pt-[16.47px] pr-[22.03px] pb-[17.32px] pl-[22.03px] ${cardClassName}`;

const exerciseCountClassName = 'mt-[6.717px] font-semibold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const exerciseListClassName = 'mt-[13.46px] flex flex-col gap-[7.706px] pr-[20.192px] pl-[20.14px]';

const exerciseCardClassName = `pt-[11.54px] pr-[15.42px] pb-[15.04px] pl-[15.47px] ${cardClassName}`;

const reviewCardClassName = 'mt-[13.53px] mr-[20.196px] ml-[20.136px]';

function JournalHeader({fallbackHref, editHref, isWritten}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[13.15px]">
            <BackButton fallbackHref={fallbackHref} className="mt-[1.85px]"/>
            <h1 className={`relative left-[0.12px] font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>PT 상세 내역</h1>
            {editHref && (
                <Link href={editHref} replace={!isWritten} aria-label={isWritten ? '수업일지 수정' : '수업일지 작성'} className="relative mt-[0.85px] mr-[5.04px] block size-[24px] justify-self-end touch-target">
                    <ThemeImg src="/images/trainer-lessons/icon_pencil.svg" darkSrc="/images/trainer-lessons/icon_pencil_dark.svg" width={24} height={24} alt=""/>
                </Link>
            )}
        </header>
    );
}

export default function TrainerLessonJournal({lessonId}) {
    const {user: me} = useAuth('trainer');
    const {data: lesson, isError} = useTrainerLessonQuery(lessonId);
    const toast = useToast();

    if (isError) return <JournalHeader fallbackHref="/trainer/users"/>;
    if (lesson === undefined || me === null) return <TrainerLessonJournalSkeleton/>;

    const {journal} = lesson;
    const isWritten = journal !== null && journal.saved_at !== null;
    const isUnsent = isWritten && journal.written_at === null;
    const userDetailHref = `/trainer/users/${lesson.center_user_id}`;

    return (
        <div className={isUnsent ? 'pb-[136px]' : 'pb-[17.89px]'}>
            <JournalHeader fallbackHref={userDetailHref} editHref={`/trainer/lessons/${lessonId}/journal/${isWritten ? 'edit' : 'new'}`} isWritten={isWritten}/>

            <div className={userCardClassName}>
                <h2 className={nameClassName}>{lesson.center_user.name}</h2>
                <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${lesson.duration_minutes}분`}/>
            </div>

            {!isWritten && <EmptyNotice className="mt-[24px] px-[20px] text-center">아직 작성하지 않은 수업일지예요</EmptyNotice>}

            {isWritten && (
                <>
                    <section className="mt-[20.994px]">
                        <div className="flex items-start justify-between gap-[12px] pr-[22.37px] pl-[20.01px]">
                            <h2 className={sectionTitleClassName}>운동 기록</h2>
                            <span className={exerciseCountClassName}>운동 {journal.exercises.length}개</span>
                        </div>

                        <ul className={exerciseListClassName}>
                            {journal.exercises.map(journalExercise => (
                                <li key={journalExercise.id} className={exerciseCardClassName}>
                                    <h3 className={`pl-[0.43px] ${nameClassName}`}>{journalExercise.exercise.name}</h3>
                                    <ExerciseBestSet bestSet={journalExercise.best_set} className="mt-[0.33px] pl-[0.43px]"/>
                                    {journalExercise.comment !== null && <TrainerCommentBox comment={journalExercise.comment} className="mt-[9.63px]"/>}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="mt-[12.834px]">
                        <h2 className={`pl-[20.01px] ${sectionTitleClassName}`}>오늘 총평</h2>
                        <PtReviewCard review={{text: journal.review, trainerInitial: getNameInitial(me.name), author: `${me.name} 트레이너`, writtenDate: formatMonthDay(journal.written_at ?? journal.saved_at)}} className={reviewCardClassName}/>
                    </section>

                    {journal.link_url !== null && <JournalAttachment linkUrl={journal.link_url}/>}
                </>
            )}

            {isUnsent && <JournalSendBar lessonId={lessonId} onSent={() => toast.show('회원에게 보냈어요')}/>}
            <Toast toast={toast} className="bottom-[calc(24px+env(safe-area-inset-bottom))]"/>
        </div>
    );
}

function JournalAttachment({linkUrl}) {
    const {preview} = useTrainerLinkPreviewQuery(linkUrl);

    return <JournalAttachmentSection preview={preview} className="mt-[12.834px]" titleClassName={`pl-[20.01px] ${sectionTitleClassName}`} cardClassName={reviewCardClassName}/>;
}

function JournalSendBar({lessonId, onSent}) {
    const queryClient = useQueryClient();
    const sendMutation = useMutation({
        mutationFn: () => trainerLessonsApi.sendJournal(lessonId).then(response => response.data.data),
        onSuccess: (sentLesson) => {
            onSent();
            queryClient.setQueryData(trainerLessonQueryKey(lessonId), sentLesson);
            return queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']});
        },
    });

    return (
        <LessonRecordBottomBar>
            <button type="button" onClick={() => sendMutation.mutate()} disabled={sendMutation.isPending || sendMutation.isSuccess} className={recordPrimaryButtonClassName}>회원에게 보내기</button>
        </LessonRecordBottomBar>
    );
}

function TrainerLessonJournalSkeleton() {
    return (
        <div aria-busy="true" className="pb-[17.89px]">
            <JournalHeader fallbackHref="/trainer/users"/>
            <div className={userCardClassName}>
                <Skeleton className="my-[4px] h-[16px] w-[64px] rounded-[4px]"/>
                <Skeleton className="mt-[4.43px] h-[14px] w-[170px] max-w-full rounded-[4px]"/>
            </div>
            <section className="mt-[20.994px]">
                <div className="flex items-start justify-between gap-[12px] pr-[22.37px] pl-[20.01px]">
                    <h2 className={sectionTitleClassName}>운동 기록</h2>
                    <Skeleton className="mt-[9.717px] h-[14px] w-[44px] rounded-[4px]"/>
                </div>
                <ul className={exerciseListClassName}>
                    {[1, 2, 3].map(key => (
                        <li key={key} className={exerciseCardClassName}>
                            <Skeleton className="my-[4px] h-[16px] w-[120px] rounded-[4px]"/>
                            <Skeleton className="my-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                            <TrainerCommentBoxSkeleton className="mt-[9.63px]"/>
                        </li>
                    ))}
                </ul>
            </section>
            <section className="mt-[12.834px]">
                <h2 className={`pl-[20.01px] ${sectionTitleClassName}`}>오늘 총평</h2>
                <PtReviewCardSkeleton className={reviewCardClassName}/>
            </section>
        </div>
    );
}
