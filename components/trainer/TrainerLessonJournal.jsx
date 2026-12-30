'use client';

import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {useRouter} from "next/navigation";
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
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatBookingTimeRange, formatHourMinutes, formatMonthDay, formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

/*
 * 트레이너앱 수업일지 확인. Figma 수업일지확인(1:12048, 제목 PT 상세 내역), 다크(31:28208)
 * 화면 값: GET /api/trainer/lessons/{id} (설계 08 화면별 API 63, useTrainerLessonQuery)
 *   회원 카드는 center_user.name, 날짜 줄은 scheduled_started_at '5월 12일 (수)' 와 수업 시간 '운동 58분'(duration_minutes)
 *   운동 카드는 일지 운동(journal.exercises)의 이름, 대표 기록(best_set: 수업일지에서 고친 값, 없으면 가장 무거운 세트), 코멘트. 기록한 세트가 없으면 무게 줄을, 코멘트가 없으면 코멘트 상자를 그리지 않는다
 *   오늘 총평과 작성자 줄 '김민수 트레이너 · 5월 12일 작성' 은 journal.review, written_at 이고 이름과 이니셜은 저장된 내 정보다 (트레이너앱 이니셜은 이름 첫 글자, 정해야할것 연동-12)
 * 일지를 아직 작성하지 않은 수업(일지가 없거나 saved_at 이 비어 있음)은 운동 기록과 총평 대신 안내 한 줄을 두고, 연필은 수업일지 작성으로 간다
 *   작성으로는 기록을 바꿔(replace) 가서, 작성완료가 이 화면으로 돌아올 때 같은 화면이 기록에 두 번 쌓이지 않게 한다
 * 지난 수업 기록(Figma 수정본 기록 완료 1005:8380 [확인 후 보내기])에서 저장만 한 일지(saved_at 은 있고 written_at 이 빈 일지)는 내용을 보여 주고 아래에 [회원에게 보내기]를 둔다
 *   POST /api/trainer/lessons/{id}/journal/send 로 회원에게 보이고 수업일지 도착 카드와 알림이 간다. 확인을 요청하는 수업은 보내기 전에 묻고 보낸 뒤 결과 창을 띄우며, 그 밖에는 알림 '회원에게 보냈어요' 를 띄운다. 보낸 뒤에는 버튼 줄을 걷는다
 *   이 버튼 줄과 문구는 Figma 에 없어 지난 수업 기록 화면들의 아래 작업 줄 모양으로 그린다 (정해야할것 트레이너-18). 작성자 줄 날짜는 보내기 전에는 저장한 날이다
 * 이동
 *   뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 그 회원의 회원 상세로 간다
 *   오른쪽 위 연필 → 수업일지 · 수정(1:12160, /trainer/lessons/{id}/journal/edit). Figma 연결은 없고 화면과 경로 표의 경로로 건다
 * Figma 는 운동 기록과 오늘 총평을 안쪽 스크롤 영역(y 208.11 ~ 826.11)으로 그렸다. 문서 스크롤로 두고 끝까지 내렸을 때 총평 카드가 같은 자리에 오게 아래를 비운다
 * Figma 첫 운동 카드(Exercise 89)만 코멘트 아이콘이 작고(9.6px) 글자가 1.5px 왼쪽에 있다. 나머지 두 카드(Exercise 90) 모양으로 통일한다 (회원앱 수업일지와 같은 기준)
 * 수업일지에 외부 링크(journal.link_url)를 붙였으면 오늘 총평 아래에 첨부 자료 카드를 둔다. 회원앱 수업일지확인과 같은 모양이고 Figma 에 없어 정한 기본안이다 (사용자 지시 12-07, 정해야할것 트레이너-19)
 */

// PROT / Card / Patterns. 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

const nameClassName = `truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

const userCardClassName = `mt-[18px] mr-[20px] ml-[20.01px] pt-[16.47px] pr-[22.03px] pb-[17.32px] pl-[22.03px] ${cardClassName}`;

const exerciseCountClassName = 'mt-[6.717px] font-semibold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const exerciseListClassName = 'mt-[13.46px] flex flex-col gap-[7.706px] pr-[20.192px] pl-[20.14px]';

const exerciseCardClassName = `pt-[11.54px] pr-[15.42px] pb-[15.04px] pl-[15.47px] ${cardClassName}`;

const reviewCardClassName = 'mt-[13.53px] mr-[20.196px] ml-[20.136px]';

// 제목 줄. 연필(수정, 작성)은 일지를 받은 뒤에 그린다. isWritten: 작성한 일지인지 (아니면 연필이 작성으로 간다)
// 제목은 Figma 에서 화면 가운데보다 0.12px 오른쪽에 있다. Figma 뒤로가기 화살표 가운데(29.5, 26)에 22px 아이콘 화살표 가운데를 맞춘다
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

// lessonId: 주소의 수업 id
export default function TrainerLessonJournal({lessonId}) {
    const {user: me} = useAuth('trainer');
    const {data: lesson, isError} = useTrainerLessonQuery(lessonId);
    // 보낸 뒤 보내기 줄이 걷혀도 알림이 남게 화면에 둔다
    const toast = useToast();
    // 보낸 뒤에는 보내기 띠가 사라져서 창은 화면이 들고 있는다
    const {openDialog, dialogProps} = useTrainerDialog();

    // 남의 수업처럼 서버가 거절하면 그 문구가 알림으로 뜨고, 뒤로가기로 나갈 수 있게 머리줄만 둔다
    if (isError) return <JournalHeader fallbackHref="/trainer/users"/>;
    // 이름과 이니셜은 저장된 내 정보라 하이드레이션이 끝난 뒤에 그린다
    if (lesson === undefined || me === null) return <TrainerLessonJournalSkeleton/>;

    const {journal} = lesson;
    // 저장한 일지는 보내기 전이어도 트레이너에게는 보인다. 회원에게는 보낸 일지(written_at)만 보인다
    const isWritten = journal !== null && journal.saved_at !== null;
    const isUnsent = isWritten && journal.written_at === null;
    const userDetailHref = `/trainer/users/${lesson.center_user_id}`;

    return (
        // Figma 안쪽 스크롤 영역이 화면 아래 17.89px 위에서 끝난다. 보내기 줄이 있으면 그 높이만큼 더 비운다
        <div className={isUnsent ? 'pb-[136px]' : 'pb-[17.89px]'}>
            <JournalHeader fallbackHref={userDetailHref} editHref={`/trainer/lessons/${lessonId}/journal/${isWritten ? 'edit' : 'new'}`} isWritten={isWritten}/>

            {/* 회원 카드 (Content 105). 회원 이름은 API 값이라 길면 말줄임한다 */}
            <div className={userCardClassName}>
                <h2 className={nameClassName}>{lesson.center_user.name}</h2>
                <PtSessionInfo className="mt-[1.43px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `운동 ${formatHourMinutes(lesson.duration_minutes)}`}/>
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
                                // Exercise 90. 운동 이름은 한 줄로 말줄임한다. 이름과 무게 줄은 코멘트 상자보다 0.43px 안쪽에 있다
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

            {/* 쿼리 키가 주소의 id 라 그 값을 넘긴다 (수업 응답 id 와 글자, 숫자가 다르다) */}
            {isUnsent && <JournalSendBar lesson={lesson} lessonId={lessonId} trainerName={me.name} openDialog={openDialog} onSent={() => toast.show('회원에게 보냈어요')}/>}
            <TrainerDialog {...dialogProps}/>
            <Toast toast={toast} className="bottom-[calc(24px+env(safe-area-inset-bottom))]"/>
        </div>
    );
}

/*
 * 첨부 자료: 수업일지에 붙인 외부 링크의 미리보기 (GET /api/trainer/link-previews). 제목과 여백은 오늘 총평과 같게 둔다
 * linkUrl: 붙인 링크
 */
function JournalAttachment({linkUrl}) {
    const {preview} = useTrainerLinkPreviewQuery(linkUrl);

    return <JournalAttachmentSection preview={preview} className="mt-[12.834px]" titleClassName={`pl-[20.01px] ${sectionTitleClassName}`} cardClassName={reviewCardClassName}/>;
}

// 저장만 한 일지를 회원에게 보내는 아래 줄. onSent: 보낸 뒤. 보내는 동안과 보낸 뒤 화면이 바뀌기 전까지 다시 누르지 않게 막는다
// 확인을 요청하는 수업은 보내기 전에 묻고 보낸 뒤 결과를 창으로 알린다 (Figma 16 지난 일지 발송, 전송 완료). 앱과 이어지지 않은 회원은 바로 보내고 알림만 띄운다
function JournalSendBar({lesson, lessonId, trainerName, openDialog, onSent}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const isConfirmRequested = lesson.member_confirm_status === 'PENDING';
    const userName = lesson.center_user.name;
    const sendMutation = useMutation({
        // 오프라인에서도 바로 실패시켜 '일지 전달 대기' 창을 띄운다
        networkMode: 'always',
        mutationFn: () => trainerLessonsApi.sendJournal(lessonId, {skipErrorPage: true}).then(response => response.data.data),
        // Figma 11 일지 / 전송 실패(1836:36922). 서버가 거절한 요청(4xx)은 그 문구가 알림으로 뜬다
        onError: (error) => {
            // 앞서 보낸 요청이 저장됐는데 응답만 잃은 경우(4xx)가 있어 상세를 다시 받는다
            if (error.response && error.response.status < 500) return queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(lessonId)});
            openDialog({
                title: '일지 전달 대기 중이에요',
                description: '전송에 실패해 일지를 저장했어요.\n회원에게 전달된 뒤부터 확인 시간을 계산해요.',
                confirmLabel: '다시 보내기',
                cancelLabel: '일지로 돌아가기',
                onConfirm: () => sendMutation.mutate(),
            });
        },
        onSuccess: async (sentLesson) => {
            // 아직 안 보낸 다른 일지가 있으면 이어서 보내게 한다 (Figma 16 지난 일지 / 전송 완료). 목록을 못 받으면 없는 것으로 본다
            const next = sentLesson.member_confirm_status !== 'PENDING' ? undefined : await trainerLessonConfirmationsApi.index({skipAlert: true, skipErrorPage: true, timeout: 3000})
                .then(({data}) => data.data.find(item => item.id !== sentLesson.id && item.restored_at === null && item.is_late_canceled !== 1 && item.member_confirm_status === 'PENDING' && !item.member_confirm_due_at))
                .catch(() => undefined);
            // 일지를 쓰는 동안 회원이 이미 확인했거나 이의를 냈을 수 있어 응답의 상태를 본다
            if (sentLesson.member_confirm_status === 'PENDING') {
                openDialog({
                    title: `${userName} 회원에게 보냈어요`,
                    description: '수업 확인 전까지는 정산에 반영되지 않아요.',
                    confirmLabel: next ? '다음 일지 보기' : '수업 확인 현황',
                    cancelLabel: next ? '수업 확인 현황' : '홈으로',
                    onConfirm: () => router.push(next ? `/trainer/lessons/${next.id}/journal` : '/trainer/mypage/confirmations'),
                    onCancel: () => router.push(next ? '/trainer/mypage/confirmations' : '/trainer/home'),
                });
            } else {
                onSent();
            }
            queryClient.setQueryData(trainerLessonQueryKey(lessonId), sentLesson);
            queryClient.invalidateQueries({queryKey: ['trainer', 'lesson-confirmations']});
            return queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']});
        },
    });

    const send = () => {
        if (!isConfirmRequested) return sendMutation.mutate();
        openDialog({
            title: `${userName} 회원에게 보낼까요?`,
            description: `${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)} · ${trainerName} 트레이너\n일지와 수업 확인 요청을 함께 보내요.`,
            confirmLabel: '일지 보내기',
            cancelLabel: '취소',
            onConfirm: () => sendMutation.mutate(),
        });
    };

    return (
        <LessonRecordBottomBar>
            <button type="button" onClick={send} disabled={sendMutation.isPending || sendMutation.isSuccess} className={recordPrimaryButtonClassName}>회원에게 보내기</button>
        </LessonRecordBottomBar>
    );
}

// 받는 동안의 자리. 고정 문구(제목, 운동 기록, 오늘 총평)는 그대로 두고 회원 카드, 운동 카드와 코멘트 상자, 총평 카드를 막대로 그린다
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
