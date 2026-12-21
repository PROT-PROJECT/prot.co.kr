'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import ExerciseBestSet from "@/components/app/ExerciseBestSet";
import JournalAttachmentSection from "@/components/app/JournalAttachmentSection";
import Skeleton from "@/components/app/Skeleton";
import PtReviewCard, {PtReviewCardSkeleton} from "@/components/app/PtReviewCard";
import PtSessionInfo from "@/components/app/PtSessionInfo";
import TrainerCommentBox, {TrainerCommentBoxSkeleton} from "@/components/app/TrainerCommentBox";
import ExerciseCardHead, {exerciseCardPaddingClassName, exerciseNameClassName} from "@/components/user/ExerciseCardHead";
import {patternCardClassName} from "@/components/app/commonClassNames";
import useLinkPreviewQuery from "@/hooks/useLinkPreviewQuery";
import lessonsApi from "@/lib/api/lessonsApi";
import {formatMonthDay, formatMonthDayWeekday, getGivenNameInitial} from "@/lib/util/utils";

const trainerCardClassName = `mt-[17.853px] mr-[19.999px] ml-[20.006px] flex items-start pt-[15.605px] pr-[15.605px] pb-[17.322px] pl-[15.605px] dark:pb-[15.615px] ${patternCardClassName}`;
const trainerInitialSizeClassName = 'size-[44px] flex-none rounded-[24.005px] dark:size-[48px]';
const trainerTextColumnClassName = 'ml-[17.998px] min-w-0 flex-1 pt-[0.863px] dark:ml-[13.993px]';

const sectionTitleClassName = 'font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const sectionHeaderClassName = 'flex items-start justify-between gap-[12px] pr-[22.367px] pl-[20.006px]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const exerciseListClassName = 'mt-[13.454px] flex flex-col gap-[7.706px] pr-[20.189px] pl-[20.143px]';
const exerciseCardClassName = `${exerciseCardPaddingClassName} pb-[15.037px] ${patternCardClassName}`;
const commentBoxClassName = 'mt-[8.739px]';

const reviewSectionClassName = 'mt-[12.837px]';
const reviewCardClassName = 'mt-[13.531px] mr-[20.189px] ml-[20.143px]';

const SKELETON_EXERCISE_COUNT = 3;

export default function LessonJournalDetail({lessonId}) {
    const {data: lesson, isLoading, isError, error} = useQuery({
        queryKey: ['lessons', lessonId],
        queryFn: () => lessonsApi.show(lessonId, {}, {skipAlert: true}).then(res => res.data.data),
    });

    if (isLoading) return <LessonJournalDetailSkeleton/>;

    if (isError) {
        if (error.response?.status === 403) {
            return (
                <EmptyNotice className="mt-[24px] px-[20px] text-center">{error.response.data.message}</EmptyNotice>
            );
        }

        return null;
    }

    const {trainer, journal} = lesson;
    const trainerInitial = getGivenNameInitial(trainer.name);
    const trainerName = `${trainer.name} 트레이너`;

    return (
        <>
            <div className={trainerCardClassName}>
                <span className={`flex items-center justify-center overflow-hidden bg-[var(--prot-color-brand-primary)] px-[6px] text-center font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${trainerInitialSizeClassName}`}>{trainerInitial}</span>
                <div className={trainerTextColumnClassName}>
                    <h2 className="truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{trainerName}</h2>
                    <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${lesson.duration_minutes}분`}/>
                </div>
            </div>

            <section className="mt-[20.995px]">
                <div className={sectionHeaderClassName}>
                    <h2 className={sectionTitleClassName}>운동 기록</h2>
                    <span className={`mt-[6.712px] font-semibold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName}`}>{`운동 ${journal.exercises.length}개`}</span>
                </div>

                <ul className={exerciseListClassName}>
                    {journal.exercises.map(journalExercise => (
                        <li key={journalExercise.id} className={exerciseCardClassName}>
                            <ExerciseCardHead>
                                <h3 className={exerciseNameClassName}>{journalExercise.exercise.name}</h3>
                                <ExerciseBestSet bestSet={journalExercise.best_set} className="mt-[1.227px]"/>
                            </ExerciseCardHead>
                            {journalExercise.comment && <TrainerCommentBox comment={journalExercise.comment} className={commentBoxClassName}/>}
                        </li>
                    ))}
                </ul>
            </section>

            <section className={reviewSectionClassName}>
                <h2 className={`pl-[20.006px] ${sectionTitleClassName}`}>오늘 총평</h2>
                <PtReviewCard review={{text: journal.review, trainerInitial, author: trainerName, writtenDate: formatMonthDay(journal.written_at)}} className={reviewCardClassName}/>
            </section>

            {journal.link_url !== null && <JournalAttachment lessonId={lessonId} linkUrl={journal.link_url}/>}
        </>
    );
}

function JournalAttachment({lessonId, linkUrl}) {
    const {preview} = useLinkPreviewQuery({
        url: linkUrl,
        queryKey: ['lessons', lessonId, 'link-preview', linkUrl],
        fetchPreview: (config) => lessonsApi.linkPreview(lessonId, config),
    });

    return <JournalAttachmentSection preview={preview} className={reviewSectionClassName} titleClassName={`pl-[20.006px] ${sectionTitleClassName}`} cardClassName={reviewCardClassName}/>;
}

function LessonJournalDetailSkeleton() {
    return (
        <div aria-busy="true">
            <div className={trainerCardClassName}>
                <Skeleton className={trainerInitialSizeClassName}/>
                <div className={trainerTextColumnClassName}>
                    <div className="py-[4px]">
                        <Skeleton className="h-[16px] w-[100px] rounded-[4px]"/>
                    </div>
                    <div className="mt-[1.43px] py-[3px]">
                        <Skeleton className="h-[14px] w-[170px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
            </div>

            <section className="mt-[20.995px]">
                <div className={sectionHeaderClassName}>
                    <h2 className={sectionTitleClassName}>운동 기록</h2>
                    <div className="mt-[6.712px] py-[3px]">
                        <Skeleton className="h-[14px] w-[44px] rounded-[4px]"/>
                    </div>
                </div>

                <ul className={exerciseListClassName}>
                    {Array.from({length: SKELETON_EXERCISE_COUNT}, (_, index) => (
                        <li key={index} className={exerciseCardClassName}>
                            <ExerciseCardHead>
                                <div className="py-[4px]">
                                    <Skeleton className="h-[16px] w-[120px] rounded-[4px]"/>
                                </div>
                                <div className="mt-[1.227px] py-[3px]">
                                    <Skeleton className="h-[14px] w-[80px] rounded-[4px]"/>
                                </div>
                            </ExerciseCardHead>
                            <TrainerCommentBoxSkeleton className={commentBoxClassName}/>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={reviewSectionClassName}>
                <h2 className={`pl-[20.006px] ${sectionTitleClassName}`}>오늘 총평</h2>
                <PtReviewCardSkeleton className={reviewCardClassName}/>
            </section>
        </div>
    );
}
