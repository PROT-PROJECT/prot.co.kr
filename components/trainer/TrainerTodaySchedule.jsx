'use client';

import Link from "next/link";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNoticeLink from "@/components/app/EmptyNoticeLink";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import ScheduleRow, {ScheduleRowSkeleton, toScheduleRow} from "@/components/trainer/ScheduleRow";
import {LessonStatus} from "@/enums/statuses";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import useTrainerTodayLessonsQuery from "@/hooks/useTrainerTodayLessonsQuery";
import useTrainerUserCountQuery from "@/hooks/useTrainerUserCountQuery";
import {LESSON_RECORDS_PATH, TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";
import {getTotal} from "@/lib/util/utils";

const emptyNotices = {
    noSchedule: {message: '오늘은 일정이 없어요\n빈 시간을 활용해볼까요?', linkLabel: '일정 바로가기', href: '/trainer/schedule'},
    noUsers: {message: '등록된 회원이 없어요\n코드를 회원님에게 공유해보세요!', linkLabel: '회원 추가하기', href: '/trainer/users/add'},
    noCenter: {message: '근무 중인 헬스장이 없어요\n헬스장을 추가해주세요!', linkLabel: '헬스장 추가하기', href: TRAINER_GYM_ADD_PATH},
};

const listClassName = 'mt-[11.23px] flex flex-col gap-[8px] px-[20px]';

const toTodayScheduleRow = (lesson, nextLessonId) => {
    const scheduleRow = toScheduleRow(lesson);
    const isStartMissed = lesson.is_start_missed === 1;

    return {
        ...scheduleRow,
        detail: lesson.status === LessonStatus.IN_PROGRESS ? `수업 중 ${scheduleRow.detail}` : scheduleRow.detail,
        isNew: scheduleRow.isNew && !isStartMissed,
        hasRecordBadge: isStartMissed,
        state: lesson.id === nextLessonId ? 'selected' : scheduleRow.state,
    };
};

function TodayScheduleHeader({hasPastLessonAction}) {
    return (
        <div className={`-mt-[0.66px] flex justify-between gap-[12px] px-[30px] ${hasPastLessonAction ? 'h-[44px] items-center' : 'items-baseline pt-[14px]'}`}>
            <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">오늘의 일정</h2>
            <div className="flex items-center gap-[8px]">
                {hasPastLessonAction && (
                    <Link href={LESSON_RECORDS_PATH} className="flex h-[44px] cursor-pointer items-center justify-center rounded-[12px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">
                        지난 수업 기록
                    </Link>
                )}
                <Link href="/trainer/schedule/all" className="relative cursor-pointer font-medium whitespace-nowrap touch-target text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">전체</Link>
            </div>
        </div>
    );
}

function EmptyScheduleNotice({notice, hasPastLessonAction}) {
    return (
        <div className={`flex flex-col items-center gap-[16px] pr-[20px] pl-[21px] ${hasPastLessonAction ? 'mt-[119.45px]' : 'mt-[123.45px]'}`}>
            <p className="text-center font-normal whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{notice.message}</p>
            <EmptyNoticeLink href={notice.href} className="pl-[4px]">{notice.linkLabel}</EmptyNoticeLink>
        </div>
    );
}

function TodayScheduleSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {[1, 2, 3].map(key => (
                <li key={key}>
                    <ScheduleRowSkeleton/>
                </li>
            ))}
        </ul>
    );
}

const getNextLessonId = (home) => (home === undefined || home.next_lesson === null ? null : home.next_lesson.id);

export default function TrainerTodaySchedule() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: lessons, isError: isLessonsError, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerTodayLessonsQuery(canLoadCenterData);
    const {data: userCount, isError: isUserCountError} = useTrainerUserCountQuery(canLoadCenterData);
    const {data: home, isError: isHomeError} = useTrainerHomeQuery();
    const lessonSheet = useLessonDetailSheet();
    const hasPastLessonAction = !isChecked || (hasCenter && userCount !== 0);

    const renderContent = () => {
        if (!isChecked) return <TodayScheduleSkeleton/>;
        if (!hasCenter) return <EmptyScheduleNotice notice={emptyNotices.noCenter} hasPastLessonAction={hasPastLessonAction}/>;
        if (lessons === undefined || userCount === undefined) return isLessonsError || isUserCountError ? null : <TodayScheduleSkeleton/>;
        if (home === undefined && !isHomeError) return <TodayScheduleSkeleton/>;
        if (userCount === 0) return <EmptyScheduleNotice notice={emptyNotices.noUsers} hasPastLessonAction={hasPastLessonAction}/>;
        if (getTotal(lessons) === 0) return <EmptyScheduleNotice notice={emptyNotices.noSchedule} hasPastLessonAction={hasPastLessonAction}/>;

        const nextLessonId = getNextLessonId(home);

        return (
            <>
                <ul className={listClassName}>
                    <InfiniteList data={lessons} renderer={lesson => (
                        <li key={lesson.id}>
                            <ScheduleRow schedule={toTodayScheduleRow(lesson, nextLessonId)} onClick={() => lessonSheet.open(lesson)}/>
                        </li>
                    )}/>
                </ul>
                <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            </>
        );
    };

    return (
        <section>
            <TodayScheduleHeader hasPastLessonAction={hasPastLessonAction}/>
            {renderContent()}
            <LessonDetailSheet {...lessonSheet.sheetProps}/>
        </section>
    );
}
