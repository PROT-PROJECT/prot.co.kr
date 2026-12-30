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
import {formatHourMinutes, formatMonthDay, formatMonthDayWeekday, getGivenNameInitial} from "@/lib/util/utils";

// 수업일지확인(1:6274) 의 트레이너 카드, 운동 기록, 오늘 총평 (GET /api/lessons/{lesson}, 08 화면별 API)
// 트레이너 카드는 trainer.name, 날짜 줄은 scheduled_started_at 과 duration_minutes, 운동 카드는 journal.exercises (exercise.name, best_set, comment)
// 오늘 총평은 journal.review, 작성자 줄은 trainer.name 과 journal.written_at 이다. 트레이너가 작성완료한 일지만 열리고, 작성 전이면 서버 문구를 화면에 그린다
// 이니셜은 Figma 대로 성을 뺀 이름 첫 글자다 (김민수 → 민, 사용자 확인 11-21, 정해야할것 연동-12)
// Figma 는 운동 기록과 오늘 총평을 안쪽 스크롤 영역(y 208 ~ 834)으로 그렸다. 문서 스크롤로 두고 끝까지 내렸을 때 총평 카드가 같은 자리에 오게 아래를 비운다
// Figma 첫 운동 카드(Exercise 22)만 코멘트 아이콘이 작고(9.6px) 글자가 1.5px 왼쪽에 있다. 나머지 두 카드(Exercise 23) 모양으로 통일한다
// 메시지 대화(UserConversation)의 수업일지 도착 카드 [수업일지 열기]가 이 화면으로 온다
// 트레이너가 수업일지에 외부 링크(journal.link_url)를 붙였으면 오늘 총평 아래에 첨부 자료 카드를 둔다. Figma 에 없어 정한 기본안이다 (사용자 지시 12-07, 정해야할것 트레이너-19)

// 트레이너 카드 (Schedule 62). 밝은 시안은 글자 묶음, 다크 시안은 48px 이니셜 원이 더 길어서 아래 여백이 다르고 카드 높이는 같다. 다크는 글자 간격도 4px 줄었다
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

// 첫 화면에 보이는 운동 카드 수 (Figma 운동 3개)
const SKELETON_EXERCISE_COUNT = 3;

// lessonId: 주소의 수업 id
export default function LessonJournalDetail({lessonId}) {
    // 서버가 막은 문구는 알림 대신 화면에 그려서 알림을 띄우지 않는다 (아래 isError)
    const {data: lesson, isLoading, isError, error} = useQuery({
        queryKey: ['lessons', lessonId],
        queryFn: () => lessonsApi.show(lessonId, {}, {skipAlert: true}).then(res => res.data.data),
    });

    if (isLoading) return <LessonJournalDetailSkeleton/>;

    // 서버가 막은 경우(아직 수업일지가 작성되지 않았어요, 본인 수업이 아닙니다 등, 403)는 그 문구를 화면에 그린다
    // 관리자가 일지를 지운 수업처럼 수업일지 도착 카드가 남아도 일지를 볼 수 없는 경우 빈 화면이 되지 않게 한다
    // 없는 수업(404)과 서버 오류(5xx)는 axiosInstance 가 다시시도 화면으로 옮기고, 응답이 없으면(네트워크) 연결 끊김 안내를 띄운다
    if (isError) {
        // 일지를 아직 볼 수 없을 때의 수업일지 화면은 Figma 에 없어 서버 문구 한 줄(EmptyNotice)로 그린다 (확정된 것 연동-18 일부, 사용자 지시 11-30)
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
                    {/* 수업 시간은 실제 시작, 종료 시각이 없으면(관리자가 완료로 바꾼 수업 등) null 이라 그리지 않는다 */}
                    <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${formatHourMinutes(lesson.duration_minutes)}`}/>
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
                                {/* 대표 세트. 기록한 세트가 없으면 줄을 그리지 않는다 */}
                                <ExerciseBestSet bestSet={journalExercise.best_set} separator="·" className="mt-[1.227px]"/>
                            </ExerciseCardHead>
                            {/* 코멘트는 선택 입력이라 쓰지 않은 운동은 코멘트 상자를 그리지 않는다 */}
                            {journalExercise.comment && <TrainerCommentBox comment={journalExercise.comment} className={commentBoxClassName}/>}
                        </li>
                    ))}
                </ul>
            </section>

            <section className={reviewSectionClassName}>
                <h2 className={`pl-[20.006px] ${sectionTitleClassName}`}>오늘 총평</h2>
                {/* 총평 카드 (Exercise 47, Selected) */}
                <PtReviewCard review={{text: journal.review, trainerInitial, author: trainerName, writtenDate: formatMonthDay(journal.written_at)}} className={reviewCardClassName}/>
            </section>

            {journal.link_url !== null && <JournalAttachment lessonId={lessonId} linkUrl={journal.link_url}/>}
        </>
    );
}

/*
 * 첨부 자료: 수업일지에 붙인 외부 링크의 미리보기 (GET /api/lessons/{lesson}/link-preview). 제목과 여백은 오늘 총평과 같게 둔다
 * lessonId: 주소의 수업 id, linkUrl: 붙인 링크 (미리보기를 받지 못했을 때 도메인을 꺼낸다)
 */
function JournalAttachment({lessonId, linkUrl}) {
    const {preview} = useLinkPreviewQuery({
        url: linkUrl,
        // 트레이너가 링크를 바꾸면 수업은 다시 받아 새 링크가 되므로, 미리보기도 새 링크로 다시 받게 키에 링크를 넣는다
        queryKey: ['lessons', lessonId, 'link-preview', linkUrl],
        fetchPreview: (config) => lessonsApi.linkPreview(lessonId, config),
    });

    return <JournalAttachmentSection preview={preview} className={reviewSectionClassName} titleClassName={`pl-[20.006px] ${sectionTitleClassName}`} cardClassName={reviewCardClassName}/>;
}

// 수업일지를 받기 전 자리. 카드 틀, 섹션 제목, 아령 아이콘, 트레이너 코멘트 글자는 그대로 두고 이름, 날짜 줄, 운동 수, 운동 이름, 대표 세트, 코멘트, 총평을 상자로 그린다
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
