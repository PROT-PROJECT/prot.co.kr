'use client';

import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useQueries} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {
    LessonRecordBottomBar,
    LessonRecordIntro,
    parseLessonIds,
    bodySmallClassName,
    captionClassName,
    primaryTextClassName,
    quietButtonClassName,
    recordCardClassName,
    recordContentClassName,
    recordPrimaryButtonClassName,
    secondaryTextClassName,
    titleSmallClassName,
} from "@/components/trainer/LessonRecordParts";
import useGoBack from "@/hooks/useGoBack";
import {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatActualEndTime, formatDate, formatMonthDay, formatTime} from "@/lib/util/utils";

function SavedJournalRow({lesson}) {
    const isSent = lesson.journal.written_at !== null;

    return (
        <li className={`flex items-center gap-[8px] ${recordCardClassName}`}>
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <p className={`flex min-w-0 font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>
                    <span className="min-w-0 truncate">{lesson.center_user.name}</span>
                    <span className="flex-none whitespace-pre"> 회원</span>
                </p>
                <p className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{`${formatTime(lesson.started_at)} - ${formatActualEndTime(lesson.started_at, lesson.ended_at)}`}</p>
            </div>
            {isSent ? (
                <span className={`flex-none px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${secondaryTextClassName}`}>보냄</span>
            ) : (
                <Link href={`/trainer/lessons/${lesson.id}/journal`} className={quietButtonClassName}>확인 후 보내기</Link>
            )}
        </li>
    );
}

const groupByDate = (lessons) => lessons.reduce((groups, lesson) => {
    const date = formatDate(lesson.started_at);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup !== undefined && lastGroup.date === date) {
        lastGroup.lessons.push(lesson);
        return groups;
    }

    return [...groups, {date, lessons: [lesson]}];
}, []);

export default function LessonRecordDone() {
    const goBack = useGoBack(LESSON_RECORDS_PATH);
    const searchParams = useSearchParams();
    const lessonIds = parseLessonIds(searchParams.get('lesson_ids'));
    const lessonQueries = useQueries({
        queries: lessonIds.map(lessonId => ({
            queryKey: trainerLessonQueryKey(lessonId),
            queryFn: () => trainerLessonsApi.show(lessonId).then(response => response.data.data),
            staleTime: 0,
        })),
    });
    const isLoading = lessonQueries.some(query => query.data === undefined && !query.isError);
    const lessons = lessonQueries.filter(query => query.data !== undefined).map(query => query.data);

    return (
        <>
            <main className={recordContentClassName}>
                <LessonRecordIntro title={`일지 ${lessonIds.length}건을 저장했어요`} description="회원에게 보낼 일지를 열어 내용을 확인하세요."/>

                {isLoading ? (
                    <div aria-busy="true" className="mt-[20px] flex flex-col gap-[10px]">
                        <Skeleton className="my-[4px] h-[18px] w-[70px] rounded-[4px]"/>
                        {lessonIds.map(lessonId => <Skeleton key={lessonId} className="h-[76px] w-full rounded-[16px]"/>)}
                    </div>
                ) : groupByDate(lessons).map(group => (
                    <section key={group.date} className="mt-[20px] flex flex-col gap-[10px]">
                        <div className="flex items-center justify-between gap-[12px]">
                            <h3 className={`font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{formatMonthDay(group.date)}</h3>
                            <span className={`font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{`미전송 ${group.lessons.filter(lesson => lesson.journal.written_at === null).length}건`}</span>
                        </div>
                        <ul className="flex flex-col gap-[10px]">
                            {group.lessons.map(lesson => <SavedJournalRow key={lesson.id} lesson={lesson}/>)}
                        </ul>
                    </section>
                ))}
            </main>

            <LessonRecordBottomBar notice="임시저장한 수업은 이어서 작성할 수 있어요.">
                <button type="button" onClick={goBack} className={recordPrimaryButtonClassName}>미작성 일지로 돌아가기</button>
            </LessonRecordBottomBar>
        </>
    );
}
