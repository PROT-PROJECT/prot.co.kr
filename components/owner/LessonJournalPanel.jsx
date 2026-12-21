'use client';

import {useId} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import ExerciseBestSet from "@/components/app/ExerciseBestSet";
import JournalAttachmentSection from "@/components/app/JournalAttachmentSection";
import PtReviewCard, {PtReviewCardSkeleton} from "@/components/app/PtReviewCard";
import PtSessionInfo from "@/components/app/PtSessionInfo";
import Skeleton from "@/components/app/Skeleton";
import TrainerCommentBox, {TrainerCommentBoxSkeleton} from "@/components/app/TrainerCommentBox";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName, lessonTitleSeparator, sectionTitleClassName} from "@/components/owner/TrainerUserDetailPanel";
import {panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import useLinkPreviewQuery from "@/hooks/useLinkPreviewQuery";
import ownerLessonsApi from "@/lib/api/owner/ownerLessonsApi";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {formatLessonTitle, formatMonthDay, formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

const nameClassName = `min-w-0 truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const cardClassName = `p-[15.545px] ${panelCardClassName}`;

const sectionClassName = 'mt-[36.397px]';
const sectionBodyClassName = 'mt-[9.535px]';

const skeletonExerciseCount = 3;

export default function LessonJournalPanel({isOpen, onClose, lessonId, dimClassName, closeOnDimClick = false}) {
    const titleId = useId();
    const lessonQuery = useQuery({
        queryKey: ['owner', 'lessons', lessonId],
        queryFn: () => ownerLessonsApi.show(lessonId).then(response => response.data.data),
        enabled: isOpen && lessonId !== null,
    });
    const isLoading = lessonQuery.isLoading || lessonQuery.isPlaceholderData;
    const lesson = !isLoading && lessonQuery.data !== undefined ? lessonQuery.data : null;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick={closeOnDimClick}
            dimClassName={dimClassName}
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="수업일지" onBack={onClose}/>
                {isLoading && <LessonJournalSkeleton/>}
                {lesson !== null && <LessonJournalContent lesson={lesson}/>}
            </div>
        </SidePanel>
    );
}

function LessonJournalContent({lesson}) {
    const {journal, trainer} = lesson;
    const isWritten = journal !== null && journal.written_at !== null;
    const trainerName = `${trainer.name} 트레이너`;

    return (
        <>
            <div className="mt-[41.514px] flex h-[28px] items-center gap-[9.099px]">
                <p className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{lesson.center_user.name}</p>
                <p className={`flex-none font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonTitle(lesson, lessonTitleSeparator)}</p>
            </div>

            <div className={`mt-[22.751px] flex flex-col gap-[4.55px] ${cardClassName}`}>
                <p className={nameClassName}>{trainerName}</p>
                <PtSessionInfo date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${lesson.duration_minutes}분`}/>
            </div>

            {!isWritten && <EmptyNotice className="mt-[24px] pl-[11.374px]">아직 작성되지 않은 수업일지예요</EmptyNotice>}

            {isWritten && (
                <>
                    <section className={sectionClassName}>
                        <div className="flex items-start justify-between gap-[12px] pl-[11.374px]">
                            <h3 className={sectionTitleClassName}>운동 기록</h3>
                            <span className={`mt-[6.712px] flex-none font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{`운동 ${journal.exercises.length}개`}</span>
                        </div>
                        <ul className={`${sectionBodyClassName} flex flex-col gap-[9.099px]`}>
                            {journal.exercises.map(journalExercise => (
                                <li key={journalExercise.id} className={cardClassName}>
                                    <h4 className={nameClassName}>{journalExercise.exercise.name}</h4>
                                    <ExerciseBestSet bestSet={journalExercise.best_set} className="mt-[1.227px]"/>
                                    {journalExercise.comment !== null && <TrainerCommentBox comment={journalExercise.comment} className="mt-[9.63px]"/>}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className={sectionClassName}>
                        <h3 className={`pl-[11.374px] ${sectionTitleClassName}`}>오늘 총평</h3>
                        <PtReviewCard review={{text: journal.review, trainerInitial: getNameInitial(trainer.name), author: trainerName, writtenDate: formatMonthDay(journal.written_at)}} className={sectionBodyClassName}/>
                    </section>

                    {journal.link_url !== null && <JournalAttachment lessonId={lesson.id} linkUrl={journal.link_url}/>}
                </>
            )}
        </>
    );
}

function JournalAttachment({lessonId, linkUrl}) {
    const {preview} = useLinkPreviewQuery({
        url: linkUrl,
        queryKey: ['owner', 'lessons', lessonId, 'link-preview', linkUrl],
        fetchPreview: (config) => ownerLessonsApi.linkPreview(lessonId, config),
    });

    return <JournalAttachmentSection preview={preview} className={sectionClassName} titleClassName={`pl-[11.374px] ${sectionTitleClassName}`} cardClassName={sectionBodyClassName} titleAs="h3"/>;
}

function LessonJournalSkeleton() {
    return (
        <div aria-busy="true">
            <div className="mt-[41.514px] flex h-[28px] items-center gap-[9.099px]">
                <Skeleton className="h-[18px] w-[64px] rounded-[4px]"/>
                <Skeleton className="h-[14px] w-[84px] rounded-[4px]"/>
            </div>
            <div className={`mt-[22.751px] flex flex-col gap-[4.55px] ${cardClassName}`}>
                <Skeleton className="my-[4px] h-[16px] w-[110px] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[170px] max-w-full rounded-[4px]"/>
            </div>
            <section className={sectionClassName}>
                <div className="flex items-start justify-between gap-[12px] pl-[11.374px]">
                    <h3 className={sectionTitleClassName}>운동 기록</h3>
                    <Skeleton className="mt-[9.712px] h-[14px] w-[44px] rounded-[4px]"/>
                </div>
                <ul className={`${sectionBodyClassName} flex flex-col gap-[9.099px]`}>
                    {Array.from({length: skeletonExerciseCount}, (_, index) => (
                        <li key={index} className={cardClassName}>
                            <Skeleton className="my-[4px] h-[16px] w-[120px] rounded-[4px]"/>
                            <Skeleton className="mt-[4.227px] mb-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                            <TrainerCommentBoxSkeleton className="mt-[9.63px]"/>
                        </li>
                    ))}
                </ul>
            </section>
            <section className={sectionClassName}>
                <h3 className={`pl-[11.374px] ${sectionTitleClassName}`}>오늘 총평</h3>
                <PtReviewCardSkeleton className={sectionBodyClassName}/>
            </section>
        </div>
    );
}
