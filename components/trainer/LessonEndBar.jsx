'use client';

import {useState} from "react";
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

function ElapsedClock({lesson, measuredAt}) {
    return formatElapsedClock(useElapsedSeconds(lesson.elapsed_seconds, measuredAt, lesson.paused_at === null));
}

function EndTimeNotice({scheduledEndedAt}) {
    const minutesUntilEnd = getMinutesUntil(scheduledEndedAt);
    if (minutesUntilEnd > 0) {
        return <>예정 시간 <span className={brandTextClassName}>{formatHourMinutes(minutesUntilEnd)} 전</span>이에요. 미리 종료할까요?</>;
    }
    if (minutesUntilEnd === 0) return <>예정 시간이에요. 지금 종료할까요?</>;

    return <>예정 시간을 <span className={brandTextClassName}>{formatHourMinutes(-minutesUntilEnd)}</span> 넘겼어요. 지금 종료할까요?</>;
}

export default function LessonEndBar({lesson, measuredAt, onBeforeEnd, onTogglePause, isPauseDisabled}) {
    const isPaused = lesson.paused_at !== null;
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();

    const endMutation = useMutation({
        mutationFn: async () => {
            await onBeforeEnd();
            return trainerLessonsApi.end(lesson.id);
        },
        onSuccess: () => {
            router.replace(`/trainer/lessons/${lesson.id}/journal/new`);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(String(lesson.id)), refetchType: 'none'}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons'], predicate: query => String(query.queryKey[2]) !== String(lesson.id)}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'home']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'settlement']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'conversations']}),
            ]);
        },
    });

    const openEndModal = () => {
        onBeforeEnd();
        setIsOpen(true);
    };

    return (
        <>
            <div className={`h-[calc(122px+env(safe-area-inset-bottom))] px-[20px] pt-[12px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <div className="flex h-[28px] items-end justify-between gap-[12px] px-[8px]">
                    <p className="flex min-w-0 items-end gap-[4px]">
                        <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{lesson.center_user.name}</span>
                        <span className="flex-none font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{lesson.round}회차</span>
                    </p>
                    <span role="timer" className={`flex-none font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${isPaused ? 'opacity-60' : ''}`}><ElapsedClock lesson={lesson} measuredAt={measuredAt}/></span>
                </div>

                <div className="mt-[8px] flex items-start gap-[8.141px] pl-[0.14px]">
                    <button type="button" onClick={onTogglePause} disabled={isPauseDisabled} className="flex h-[58px] w-[143px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]">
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
                onConfirm={() => endMutation.mutate()}
                cancelLabel={getMinutesUntil(lesson.scheduled_ended_at) <= 0 ? '닫기' : undefined}
                isConfirmDisabled={endMutation.isPending || endMutation.isSuccess}
            >
                <span className={`wrap-anywhere ${primaryTextClassName}`}>{lesson.center_user.name}</span> 회원의 {lesson.round}회차 PT가<br/>
                <EndTimeNotice scheduledEndedAt={lesson.scheduled_ended_at}/>
            </LessonConfirmModal>
        </>
    );
}
