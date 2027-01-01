'use client';

import {LessonStatus} from "@/enums/statuses";
import {useEffect, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import LessonConfirmModal from "@/components/trainer/LessonConfirmModal";
import {bottomFadeClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import {brandTextClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import {formatElapsedClock, formatHourMinutes, getMinutesUntil} from "@/lib/util/utils";

// 수업 진행 중 화면 아래 고정 띠. Figma 수업일지 · 수업 진행 중(1:11577) 의 div(1:11594), 다크(31:27952)
// 회원 이름과 회차, 수업 시간, 일시정지(PROT / Controls, Pause), 수업종료(PROT / Button, Primary Large) 와 수업종료가 띄우는 수업종료확정 모달(1:12125)
// 값은 수업 상세 API 값이다: 회원 이름(center_user.name), '11회차'(round), 수업 시간(서버가 멈춘 시간을 빼고 잰 elapsed_seconds 에서 센다)
// 일시정지: POST /api/trainer/lessons/{id}/pause, resume (정해야할것 확정된 것 08-D). 수업 시간이 멈추고 [계속하기] 로 바뀐다. 요청은 LessonProgress 가 한다
//   멈춘 모습은 Figma 에 없어 회원앱 운동 일시정지와 같게 정했다: 버튼은 재생 아이콘과 '계속하기', 수업 시간은 60% 흐리게 서 있다 (회원 홈 운동 타이머 카드와 같다)
// 수업 종료하기: PATCH /api/trainer/lessons/{id}/end (설계 08 화면별 API 59). 수업을 끝내면 '수업이 끝났어요' 창에서 수업일지 작성(/trainer/lessons/{id}/journal/new)이나 홈으로 간다
//   끝난 수업 화면으로 뒤로가기로 돌아오지 않게 기록을 바꿔서(replace) 이동한다
//   끝나면 수업, 회원 상세(오늘의 PT), 홈, 이번달 수업 수(정산), 대화(수업 종료 카드가 생긴다) 쿼리를 무효화한다. 이미 끝난 수업이면 서버 문구가 알림으로 뜬다
//   이 화면의 수업은 다시 받지 않고 다음에 열 때 받는다 (떠나기 전에 끝난 수업 안내가 잠깐 보이지 않게)
//   보낸 수업 메모 저장이 끝난 뒤에 종료한다 (종료된 수업에는 메모가 남지 않는다)
// 예정 종료 시각이 되면 수업마다 한 번 '종료 후 일지 작성 / 계속 진행' 을 묻는다. 물은 수업은 기기에 남겨 다시 묻지 않는다
// 모달 둘째 줄은 예정 종료 시각(scheduled_ended_at)까지 남은 시간이다. 지났으면 넘긴 시간을 쓰고 아래 버튼은 '예정 시간까지 대기' 대신 '닫기' 다 (정해야할것 트레이너연동-18)

// 수업 시간 '48:20'. 서버가 잰 수업 시간(elapsed_seconds)에서 받은 뒤로 1초마다 더하고, 멈춘 동안은 서 있다
// lesson: 수업 상세, measuredAt: 그 값을 받은 시각(밀리초)
function ElapsedClock({lesson, measuredAt}) {
    return formatElapsedClock(useElapsedSeconds(lesson.elapsed_seconds, measuredAt, lesson.paused_at === null));
}

// 모달 둘째 줄. 예정 종료 전이면 남은 시간, 예정 종료 시각의 1분 안이면 예정 시간, 지났으면 넘긴 시간. 모달을 열 때 다시 센다
function EndTimeNotice({scheduledEndedAt}) {
    const minutesUntilEnd = getMinutesUntil(scheduledEndedAt);
    if (minutesUntilEnd > 0) {
        return <>예정 시간 <span className={brandTextClassName}>{formatHourMinutes(minutesUntilEnd)} 전</span>이에요. 미리 종료할까요?</>;
    }
    if (minutesUntilEnd === 0) return <>예정 시간이에요. 지금 종료할까요?</>;

    return <>예정 시간을 <span className={brandTextClassName}>{formatHourMinutes(-minutesUntilEnd)}</span> 넘겼어요. 지금 종료할까요?</>;
}

// lesson: 수업 상세 API 의 수업 (진행 중), measuredAt: 수업 상세를 받은 시각(밀리초, 수업 시간을 센다)
// onBeforeEnd: 수업종료 모달을 열 때와 종료하기 전에 할 일 (수업 메모 저장). 끝날 때 풀리는 Promise 를 돌려준다
// onTogglePause: 일시정지, 계속하기를 누를 때, isPauseDisabled: 일시정지 요청이나 세트 완료 요청 중
// openDialog: 창은 LessonProgress 가 그린다 (이 띠가 내려가도 남는다), isDialogOpen: 그 창이 열려 있는지
export default function LessonEndBar({lesson, measuredAt, onBeforeEnd, onTogglePause, isPauseDisabled, openDialog, isDialogOpen}) {
    const isPaused = lesson.paused_at !== null;
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();

    // Figma 11 수업 종료 / 완료(1836:36940). 닫으면 일지는 나중에 쓰는 것으로 보고 홈으로 간다 (끝난 수업의 진행 화면에 남기지 않는다)
    const openDoneDialog = () => {
        const writeLater = () => router.replace('/trainer/home');
        openDialog({
            title: '수업이 끝났어요',
            description: `${lesson.center_user.name} 회원 · ${lesson.round}회차 PT\n회원에게 보낼 일지를 작성해 주세요.`,
            confirmLabel: '일지 작성하기',
            cancelLabel: '나중에 작성',
            onConfirm: () => router.replace(`/trainer/lessons/${lesson.id}/journal/new`),
            onCancel: writeLater,
            onDismiss: writeLater,
        });
    };

    // Figma 11 수업 종료 / 응답 지연(1836:36931). 끝나지 않았으면 종료 확인 창을 다시 연다
    const openDelayedDialog = () => openDialog({
        title: '종료 여부를 확인해 주세요',
        description: '연결이 끊어져 결과를 받지 못했어요.\n종료 여부를 확인한 뒤 다시 시도해 주세요.',
        confirmLabel: '수업 상태 확인',
        cancelLabel: '닫기',
        onConfirm: () => trainerLessonsApi.show(lesson.id, {skipErrorPage: true}).then(response => {
            if (response.data.data.status !== LessonStatus.COMPLETED) return setIsOpen(true);
            openDoneDialog();
            return invalidateEnded();
        }, openDelayedDialog),
    });

    const invalidateEnded = () => Promise.all([
                // 수업 상세 키는 주소의 수업 id(글자)다
        queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(String(lesson.id)), refetchType: 'none'}),
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => String(query.queryKey[2]) !== String(lesson.id)}),
        queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
        queryClient.invalidateQueries({queryKey: ['trainer', 'home']}),
        queryClient.invalidateQueries({queryKey: ['trainer', 'settlement']}),
        queryClient.invalidateQueries({queryKey: ['trainer', 'conversations']}),
    ]);

    const endMutation = useMutation({
        // 오프라인에서도 바로 실패시켜 '종료 여부를 확인해 주세요' 창을 띄운다
        networkMode: 'always',
        mutationFn: async () => {
            await onBeforeEnd();
            return trainerLessonsApi.end(lesson.id, {}, {skipErrorPage: true});
        },
        onSuccess: (response, isWritingJournal) => {
            setIsOpen(false);
            if (isWritingJournal) router.replace(`/trainer/lessons/${lesson.id}/journal/new`);
            else openDoneDialog();
            return invalidateEnded();
        },
        // 서버가 거절한 요청(4xx)은 그 문구가 알림으로 뜬다
        onError: (error) => {
            // 이미 끝난 수업이면 진행 화면에 남지 않게 다시 받는다
            if (error.response && error.response.status < 500) return queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(String(lesson.id))});
            setIsOpen(false);
            openDelayedDialog();
        },
    });

    const openEndModal = () => {
        onBeforeEnd();
        setIsOpen(true);
    };

    const askAtEndRef = useRef(null);
    useEffect(() => {
        askAtEndRef.current = () => {
            const key = `prot:lesson-end-asked:${lesson.id}`;
            // 예정 종료 시각이 지난 뒤에 시작한 수업은 시작하자마자 묻지 않는다
            const isStartedLate = Boolean(lesson.started_at) && lesson.started_at >= lesson.scheduled_ended_at;
            // 일시정지, 나가기 확인 창이 떠 있거나 그 요청 중이면 덮지 않고 닫힌 뒤에 묻는다
            if (isStartedLate || isOpen || isDialogOpen || isPauseDisabled || endMutation.isPending || endMutation.isSuccess || getMinutesUntil(lesson.scheduled_ended_at) > 0 || localStorage.getItem(key) !== null) return;
            localStorage.setItem(key, '1');
            openDialog({
                title: '예약한 수업 시간이 끝났어요',
                description: `${lesson.center_user.name} 회원 · ${lesson.round}회차 PT\n수업을 마칠까요?`,
                confirmLabel: '종료 후 일지 작성',
                cancelLabel: '계속 진행',
                onConfirm: () => endMutation.mutate(true),
            });
        };
    });
    // 앱이 뒤에 있으면 타이머가 늦어져서 시각을 주기적으로 다시 본다
    useEffect(() => {
        const check = () => askAtEndRef.current();
        check();
        const timer = setInterval(check, 5000);
        return () => clearInterval(timer);
    }, []);

    // 일시정지하면 다시 시작할지 묻는다 (Figma 11 수업 일시정지 / 재개 1836:36958)
    const togglePause = () => onTogglePause(isPaused, {
        onSuccess: (response) => {
            if (isPaused) return;
            const seconds = response.data.data.elapsed_seconds;
            openDialog({
                title: '수업을 잠시 멈췄어요',
                description: `${lesson.center_user.name} 회원 · ${lesson.round}회차 PT\n${Math.floor(seconds / 60)}분 ${seconds % 60}초부터 이어서 진행할 수 있어요.`,
                confirmLabel: '수업 계속하기',
                cancelLabel: '수업 종료하기',
                onConfirm: () => onTogglePause(true),
                onCancel: openEndModal,
            });
        },
    });

    return (
        <>
            {/* Figma shadow 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다 */}
            <div className={`h-[calc(122px+env(safe-area-inset-bottom))] px-[20px] pt-[12px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                {/* 회원 이름은 API 값이라 길면 말줄임하고, 수업 시간은 줄어들지 않는다 */}
                <div className="flex h-[28px] items-end justify-between gap-[12px] px-[8px]">
                    <p className="flex min-w-0 items-end gap-[4px]">
                        <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{lesson.center_user.name}</span>
                        <span className="flex-none font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{lesson.round}회차</span>
                    </p>
                    {/* 수업 시간은 멈춘 시간을 뺀다 (정해야할것 확정된 것 08-D). 멈춘 동안은 60% 흐리게 서 있다 */}
                    <span role="timer" className={`flex-none font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${isPaused ? 'opacity-60' : ''}`}><ElapsedClock lesson={lesson} measuredAt={measuredAt}/></span>
                </div>

                {/* Figma 일시정지 버튼은 58px, 수업종료 버튼은 52px 높이로 위를 맞춰 놓았다 */}
                <div className="mt-[8px] flex items-start gap-[8.141px] pl-[0.14px]">
                    {/* 일시정지. 멈춘 동안은 재생 아이콘과 계속하기로 바뀐다 (회원앱 루틴 진행의 일시정지와 같은 아이콘) */}
                    <button type="button" onClick={togglePause} disabled={isPauseDisabled} className="flex h-[58px] w-[143px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        {isPaused
                            ? <ThemeImg className="flex-none" src="/images/user-routine/icon_play.svg" darkSrc="/images/user-routine/icon_play_dark.svg" width={20} height={20} alt=""/>
                            : <ThemeImg className="flex-none" src="/images/user-routine/icon_pause.svg" darkSrc="/images/user-routine/icon_pause_dark.svg" width={20} height={20} alt=""/>}
                        <span className={`font-semibold whitespace-nowrap ${labelClassName} ${primaryTextClassName}`}>{isPaused ? '계속하기' : '일시정지'}</span>
                    </button>
                    <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={openEndModal} className={`flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`}>수업종료</button>
                </div>
            </div>

            <LessonConfirmModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title="수업을 종료할까요?"
                confirmLabel="수업 종료하기"
                onConfirm={() => endMutation.mutate(false)}
                cancelLabel={getMinutesUntil(lesson.scheduled_ended_at) <= 0 ? '닫기' : undefined}
                isConfirmDisabled={endMutation.isPending || endMutation.isSuccess}
            >
                {/* Figma 는 두 줄로 나눠 쓴 문구다. 회원 이름은 길면 줄이 늘어난다. 닫히며 흐려지는 동안에도 글을 남겨 모달 높이가 바뀌지 않게 한다 */}
                <span className={`wrap-anywhere ${primaryTextClassName}`}>{lesson.center_user.name}</span> 회원의 {lesson.round}회차 PT가<br/>
                <EndTimeNotice scheduledEndedAt={lesson.scheduled_ended_at}/>
            </LessonConfirmModal>
        </>
    );
}
