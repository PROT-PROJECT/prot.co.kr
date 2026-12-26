'use client';

import Link from "next/link";
import {useEffect} from "react";
import {useRouter, useSearchParams} from "next/navigation";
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

/*
 * 트레이너앱 지난 수업 일지 기록 완료. Figma 수정본 지난 수업 일지 · 저장 완료 및 개별 전송(1005:8380), 다크(1005:8452) 390x844 기준
 * 수업 일지 작성에서 저장한 수업(주소 lesson_ids)을 수업 날짜별로 묶고, 날짜 옆에 아직 회원에게 보내지 않은 수(미전송 N건)를 쓴다
 * 수업 값은 수업마다 GET /api/trainer/lessons/{id} 다 (수업 일지 작성과 같은 키라 받아 둔 값을 쓴다). 행의 시간은 실제 수업 시간이다
 * [확인 후 보내기]는 그 수업의 수업일지 확인(/trainer/lessons/{id}/journal)을 연다. 그 화면의 [회원에게 보내기]로 보낸다 (정해야할것 트레이너-18)
 *   보낸 수업은 돌아왔을 때 버튼 대신 '보냄' 을 쓴다 (Figma 에 없는 모습)
 * [미작성 일지로 돌아가기]는 작성할 수업 선택으로 돌아간다. 수업 일지 작성과 이 화면은 기록을 바꿔 와서 바로 앞 기록이 작성할 수업 선택이다 (기록이 없으면 그 주소로 간다)
 */

// 저장한 일지 한 줄 (Figma 정태호 회원의 저장한 일지 1005:8438)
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

// 수업 날짜별 묶음 [{date, lessons}]. 저장한 순서(작성 순서)를 지킨다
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
    const router = useRouter();
    const searchParams = useSearchParams();
    const lessonIds = parseLessonIds(searchParams.get('lesson_ids'));
    // 보내고 돌아오면 다시 받아 '보냄' 으로 바꾼다 (staleTime 0)
    const lessonQueries = useQueries({
        queries: lessonIds.map(lessonId => ({
            queryKey: trainerLessonQueryKey(lessonId),
            queryFn: () => trainerLessonsApi.show(lessonId).then(response => response.data.data),
            staleTime: 0,
        })),
    });
    const isLoading = lessonQueries.some(query => query.data === undefined && !query.isError);
    // 불러오기에 실패한 수업은 빼고 그린다 (실패 문구는 axiosInstance 가 띄운다)
    // 일지를 쓰지 않은 수업(주소를 직접 연 경우 등)도 뺀다. 저장한 일지가 하나도 없으면 작성할 수업 선택으로 보낸다
    const lessons = lessonQueries.map(query => query.data).filter(lesson => lesson && lesson.journal !== null);
    const hasNoJournal = !isLoading && lessons.length === 0 && lessonQueries.every(query => !query.isError);

    useEffect(() => {
        if (hasNoJournal) router.replace(LESSON_RECORDS_PATH);
    }, [hasNoJournal, router]);

    return (
        <>
            <main className={recordContentClassName}>
                <LessonRecordIntro title={`일지 ${isLoading ? lessonIds.length : lessons.length}건을 저장했어요`} description="회원에게 보낼 일지를 열어 내용을 확인하세요."/>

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
