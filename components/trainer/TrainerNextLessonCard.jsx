'use client';

import Link from "next/link";
import {useEffect, useState} from "react";
import {useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import LessonStartConfirmModal from "@/components/trainer/LessonStartConfirmModal";
import {LessonStatus} from "@/enums/statuses";
import useCurrentMinute from "@/hooks/useCurrentMinute";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerHomeQuery, {trainerHomeQueryKey} from "@/hooks/useTrainerHomeQuery";
import useTrainerUserCountQuery from "@/hooks/useTrainerUserCountQuery";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";
import {formatBookingTimeRange, formatHourMinutes, formatMonthDay, formatTime, getMinutesUntil, isToday} from "@/lib/util/utils";

const cardClassName = 'mx-[20px] flex items-start gap-[6px] rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[13px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const titleClassName = 'font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const cardSecondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const buttonClassName = `relative flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[10px] font-bold whitespace-nowrap touch-target ${labelSmallClassName}`;

const outlineButtonClassName = `${buttonClassName} border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

const primaryButtonClassName = `${buttonClassName} w-[88px] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)]`;

const getStartLabel = (lesson) => {
    const minutesUntilStart = getMinutesUntil(lesson.scheduled_started_at);
    if (minutesUntilStart > 0) return `${formatHourMinutes(minutesUntilStart)} 후 시작`;
    if (minutesUntilStart === 0) return '지금 시작';

    return `${formatHourMinutes(-minutesUntilStart)} 지남`;
};

const formatNextLessonTime = (lesson, isInProgress) => {
    const time = isInProgress ? formatBookingTimeRange(lesson) : formatTime(lesson.scheduled_started_at);
    const dateTime = isToday(lesson.scheduled_started_at) ? time : `${formatMonthDay(lesson.scheduled_started_at)} ${time}`;

    return `${dateTime}, ${lesson.round}회차 PT`;
};

function EmptyLessonCard({notice}) {
    return (
        <section className={cardClassName}>
            <div className="flex min-w-0 flex-1 flex-col pt-[12px] pb-[17px]">
                <h2 className={`font-bold ${labelSmallClassName} ${cardSecondaryTextClassName}`}>다음 수업</h2>
                <p className={`mt-[11px] min-w-0 truncate ${titleClassName}`}>{notice.message}</p>
            </div>
            <Link href={notice.href} className={`mt-[25px] min-w-[78px] px-[14.5px] ${outlineButtonClassName}`}>{notice.linkLabel}</Link>
        </section>
    );
}

function LessonCard({lesson}) {
    const [isStartOpen, setIsStartOpen] = useState(false);
    const isInProgress = lesson.status === LessonStatus.IN_PROGRESS;

    return (
        <>
            <section className={cardClassName}>
                <div className="flex min-w-0 flex-1 flex-col pt-[11px] pb-[8px]">
                    {isInProgress ? (
                        <p className={`flex items-center gap-[5px] font-bold ${labelSmallClassName} text-[color:var(--prot-color-brand-primary)]`}>
                            <span aria-hidden="true" className="size-[6px] flex-none rounded-full bg-[var(--prot-color-brand-primary)]"/>
                            수업 중
                        </p>
                    ) : (
                        <p className={`font-bold ${labelSmallClassName} text-[color:var(--prot-color-brand-primary)]`}>{getStartLabel(lesson)}</p>
                    )}
                    <h2 className={`mt-[6px] flex min-w-0 ${titleClassName}`}>
                        <span className="min-w-0 truncate">{lesson.center_user.name}</span>
                        <span className="flex-none whitespace-pre"> 회원</span>
                    </h2>
                    <p className={`-mt-px truncate font-normal ${labelSmallClassName} ${cardSecondaryTextClassName}`}>{formatNextLessonTime(lesson, isInProgress)}</p>
                </div>
                <div className="mt-[27px] flex flex-none gap-[6px]">
                    <Link href={`/trainer/users/${lesson.center_user_id}`} className={`w-[72px] ${outlineButtonClassName}`}>회원 정보</Link>
                    {isInProgress ? (
                        <Link href={`/trainer/lessons/${lesson.id}`} className={primaryButtonClassName}>수업 계속</Link>
                    ) : (
                        <button type="button" aria-haspopup="dialog" aria-expanded={isStartOpen} onClick={() => setIsStartOpen(true)} className={primaryButtonClassName}>수업 시작</button>
                    )}
                </div>
            </section>

            {!isInProgress && <LessonStartConfirmModal isOpen={isStartOpen} onClose={() => setIsStartOpen(false)} lesson={lesson} userName={lesson.center_user.name} centerUserId={lesson.center_user_id}/>}
        </>
    );
}

function NextLessonCardSkeleton() {
    return (
        <div aria-busy="true" className={cardClassName}>
            <div className="flex min-w-0 flex-1 flex-col pt-[11px] pb-[8px]">
                <Skeleton className="my-[2px] h-[12px] w-[60px] rounded-[4px]"/>
                <Skeleton className="mt-[10px] mb-[4px] h-[18px] w-[110px] rounded-[4px]"/>
                <Skeleton className="mt-[1px] mb-[2px] h-[12px] w-[100px] rounded-[4px]"/>
            </div>
        </div>
    );
}

const emptyNotices = {
    noSchedule: {message: '오늘 예정된 수업이 없어요', linkLabel: '일정 보기', href: '/trainer/schedule'},
    noUsers: {message: '등록된 회원이 없어요', linkLabel: '회원 관리', href: '/trainer/users'},
    noCenter: {message: '근무 중인 헬스장이 없어요', linkLabel: '헬스장 추가', href: TRAINER_GYM_ADD_PATH},
};

export default function TrainerNextLessonCard() {
    const queryClient = useQueryClient();
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: home, isError: isHomeError} = useTrainerHomeQuery();
    const {data: userCount, isError: isUserCountError} = useTrainerUserCountQuery(canLoadCenterData);
    const currentMinute = useCurrentMinute();
    const nextLesson = home === undefined ? null : home.next_lesson;
    const isNextLessonOver = nextLesson !== null && nextLesson.status === LessonStatus.SCHEDULED && getMinutesUntil(nextLesson.scheduled_ended_at) <= 0;

    useEffect(() => {
        if (!isNextLessonOver) return;
        queryClient.invalidateQueries({queryKey: trainerHomeQueryKey});
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']});
    }, [isNextLessonOver, currentMinute, queryClient]);

    if (!isChecked) return <NextLessonCardSkeleton/>;
    if (!hasCenter) return <EmptyLessonCard notice={emptyNotices.noCenter}/>;
    if (home === undefined || userCount === undefined) return isHomeError || isUserCountError ? null : <NextLessonCardSkeleton/>;
    if (userCount === 0) return <EmptyLessonCard notice={emptyNotices.noUsers}/>;
    if (home.next_lesson === null) return <EmptyLessonCard notice={emptyNotices.noSchedule}/>;

    return <LessonCard lesson={home.next_lesson}/>;
}
