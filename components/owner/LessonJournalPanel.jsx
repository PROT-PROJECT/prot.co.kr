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
import {formatHourMinutes, formatLessonTitle, formatMonthDay, formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

/*
 * 대표 웹 수업일지 패널. Figma 대표 웹 페이지에 수업일지 화면이 없어(12-10 확인) 앱 수업일지확인(회원 1:6274, 트레이너 1:12048)을 바탕으로 정한 기본안이다 (사용자 지시 12-10, 정해야할것 대표-15)
 * 여는 곳
 *   트레이너 관리 회원별 정보 및 일지 확인 패널(1:13556)의 PT 내역(수업일지) 카드. 같은 폭, 같은 자리라 회원별 정보 패널을 덮고, 딤은 아래 패널이 깔아서 투명으로 둔다
 *   대시보드 방금 작성된 수업 일지 카드의 행과, 그 카드의 전체 → 로 여는 수업 일지 전체 패널의 행
 * 틀은 회원별 정보 패널과 같다 (폭 443.59px, 바탕, 제목 줄, 카드 모양, 묶음 제목). 전환은 대표 웹의 다른 오른쪽 패널과 같다 (SidePanel, MOVE_IN LEFT 0.3초 EASE_OUT)
 * 값: GET /api/owner/lessons/{lesson} (보기만 한다)
 *   이름 줄은 회원 이름과 PT 내역 카드 제목('11회차, 하체'), 트레이너 카드는 '김민수 트레이너' 와 날짜 줄('5월 12일 (수)', '운동 58분')이다
 *   운동 기록, 오늘 총평, 첨부 자료는 앱 수업일지확인과 같은 내용이고 같은 부품(ExerciseBestSet, TrainerCommentBox, PtReviewCard, JournalAttachmentSection)을 쓴다. 작성자 이니셜은 대표 웹 기준인 이름 첫 글자다 (연동-12)
 *   시작하지 않은 수업과 회원에게 보내기 전 일지는 서버가 내용을 내려주지 않아 운동 기록 대신 안내 한 줄을 둔다 (회원에게 보이는 일지만 대표에게도 보인다)
 *   받는 동안과 다른 수업을 골라 새로 받는 동안 이름 줄, 트레이너 카드, 운동 카드, 총평 카드 자리에 스켈레톤을 두고, 받지 못하면(다른 센터 수업 등) 알림을 띄우고 그 자리를 비운다
 */

const nameClassName = `min-w-0 truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const cardClassName = `p-[15.545px] ${panelCardClassName}`;

// 묶음 사이 간격과 제목 아래 간격은 회원별 정보 패널의 코칭 메모, PT 내역 묶음 값이다
const sectionClassName = 'mt-[36.397px]';
const sectionBodyClassName = 'mt-[9.535px]';

// 받기 전 운동 카드 수 (앱 수업일지확인과 같다)
const skeletonExerciseCount = 3;

// isOpen: 열림, onClose: 닫기 (뒤로가기, closeOnDimClick 이면 딤)
// lessonId: 고른 수업 id (처음 열기 전이면 null)
// dimClassName, closeOnDimClick: 딤 색과 딤을 누르면 닫는지. 다른 패널 위에 띄우면 아래 패널이 딤을 깔아서 투명으로 둔다
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function LessonJournalPanel({isOpen, onClose, lessonId, dimClassName, closeOnDimClick = false}) {
    const titleId = useId();
    const lessonQuery = useQuery({
        queryKey: ['owner', 'lessons', lessonId],
        queryFn: () => ownerLessonsApi.show(lessonId).then(response => response.data.data),
        enabled: isOpen && lessonId !== null,
    });
    // 다른 수업을 고르면 새 값을 받을 때까지 이전 수업 값(keepPreviousData) 대신 자리를 그린다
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
            {/* 이름 줄. 회원 이름은 API 값이라 길면 말줄임하고, 카드 제목은 줄지 않는다 */}
            <div className="mt-[41.514px] flex h-[28px] items-center gap-[9.099px]">
                <p className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{lesson.center_user.name}</p>
                <p className={`flex-none font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonTitle(lesson, lessonTitleSeparator)}</p>
            </div>

            {/* 트레이너 카드. 수업 시간은 실제 시작, 종료 시각이 없으면(관리자가 완료로 바꾼 수업 등) null 이라 그리지 않는다 */}
            <div className={`mt-[22.751px] flex flex-col gap-[4.55px] ${cardClassName}`}>
                <p className={nameClassName}>{trainerName}</p>
                <PtSessionInfo date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${formatHourMinutes(lesson.duration_minutes)}`}/>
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
                                    {/* 운동 이름은 한 줄로 말줄임한다 */}
                                    <h4 className={nameClassName}>{journalExercise.exercise.name}</h4>
                                    {/* 대표 세트. 기록한 세트가 없으면 줄을 그리지 않는다 */}
                                    <ExerciseBestSet bestSet={journalExercise.best_set} className="mt-[1.227px]"/>
                                    {/* 코멘트는 선택 입력이라 쓰지 않은 운동은 코멘트 상자를 그리지 않는다 */}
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

/*
 * 첨부 자료: 수업일지에 붙인 외부 링크의 미리보기 (GET /api/owner/lessons/{lesson}/link-preview). 제목과 간격은 오늘 총평과 같게 둔다
 * lessonId: 수업 id, linkUrl: 붙인 링크 (미리보기를 받지 못했을 때 도메인을 꺼낸다)
 */
function JournalAttachment({lessonId, linkUrl}) {
    const {preview} = useLinkPreviewQuery({
        url: linkUrl,
        // 트레이너가 링크를 바꾸면 수업을 다시 받아 새 링크가 되므로, 미리보기도 새 링크로 다시 받게 키에 링크를 넣는다
        queryKey: ['owner', 'lessons', lessonId, 'link-preview', linkUrl],
        fetchPreview: (config) => ownerLessonsApi.linkPreview(lessonId, config),
    });

    return <JournalAttachmentSection preview={preview} className={sectionClassName} titleClassName={`pl-[11.374px] ${sectionTitleClassName}`} cardClassName={sectionBodyClassName} titleAs="h3"/>;
}

// 받는 동안의 자리. 고정 문구(운동 기록, 오늘 총평, 트레이너 코멘트)는 그대로 두고 이름 줄, 트레이너 카드, 운동 카드, 총평 카드를 막대로 그린다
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
