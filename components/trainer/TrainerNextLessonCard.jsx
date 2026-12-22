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

/*
 * 트레이너앱 홈 머리줄 아래 다음 수업 카드 (Figma 수정본 PROT / 다음 수업 · 현재 수업). 350x84, 다크는 회색 카드다
 *   예정 수업(860:21125, 다크 860:21189): '10분 후 시작', 회원 이름, '19:00, 11회차 PT', [회원 정보] [수업 시작]
 *   수업 중(860:21171, 다크 860:21235): 빨간 점과 '수업 중', 회원 이름, '19:00 - 20:00, 11회차 PT', [회원 정보] [수업 계속]
 *   오늘 일정 없음(860:21157): '다음 수업', '오늘 예정된 수업이 없어요', [일정 보기]. 등록 회원 없음(860:21143): '등록된 회원이 없어요', [회원 관리]
 * 수업은 GET /api/trainer/home 의 next_lesson 이다. 지금 센터에서 진행 중인 수업, 없으면 오늘 예약 시간이 끝나지 않은 가장 빠른 예정 수업이다 (03)
 *   오늘 수업이 다 끝났거나 남은 수업이 없으면 오늘 일정 없음 모습이다. 담당 회원이 없으면(useTrainerUserCountQuery) 오늘의 일정 안내처럼 등록 회원 없음이 먼저다
 * 이동: [회원 정보] 회원정보(1:11899, /trainer/users/{회원 id}), [수업 시작] 수업시작확정 모달(1:12119, LessonStartConfirmModal), [일정 보기] 일정(1:9306), [회원 관리] 회원(1:11689)
 *   [수업 계속]은 Figma 연결이 [수업 시작] 것을 그대로 둔 수업시작확정이라, 컴포넌트 설명('진행 화면으로 돌아갑니다')대로 수업 진행 중 화면(/trainer/lessons/{id})으로 간다
 * Figma 에 없어 정한 것 (정해야할것 트레이너-17)
 *   남은 시간은 분이 바뀔 때마다 다시 센다. 시작 시각이 지났는데 예약 시간이 끝나지 않은 수업은 '10분 지남', 시작 시각 그 분에는 '지금 시작' 이다
 *   시작하지 않은 채 예약 시간이 끝나면 서버가 그다음 수업을 주므로, 홈을 켜 둔 채로 그 시각이 지나면 홈 요약과 오늘 수업을 다시 받는다
 *   두 시안의 회차 문구('11회차 PT', 'PT 11회차')는 첫 시안대로 '11회차 PT' 로 맞추고, Figma 가운뎃점은 쉼표, 긴 줄표는 ' - ' 로 쓴다 (연동-6)
 *   오늘 이전에 시작해 끝내지 않은 수업도 진행 중이면 카드에 나온다. 그때는 시간 앞에 날짜('5월 13일')를 붙인다
 *   근무 중인 센터가 없으면 '근무 중인 헬스장이 없어요' 와 [헬스장 추가] 다 (오늘의 일정 안내와 같다, 트레이너연동-6)
 * 테두리가 있는 카드라 Figma 의 left, top 값을 그대로 안쪽 여백으로 쓴다 (absolute 자리는 테두리 안쪽 기준이다)
 */

const cardClassName = 'mx-[20px] flex items-start gap-[6px] rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[13px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const titleClassName = 'font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 카드의 회색 글자. Figma 는 공용 회색 글자(trainerClassNames 의 #606060)가 아닌 PROT/Color/text/secondary(#646464)다
const cardSecondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 36px 버튼은 누르는 영역만 위아래로 44px 까지 넓힌다 (폭은 44px 를 넘는다)
const buttonClassName = `relative flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[10px] font-bold whitespace-nowrap touch-target ${labelSmallClassName}`;

const outlineButtonClassName = `${buttonClassName} border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

// [수업 시작], [수업 계속]. 밝은, 다크 시안 모두 빨간 바탕에 흰 글자다
const primaryButtonClassName = `${buttonClassName} w-[88px] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)]`;

// 시작까지 남은 시간 ('10분 후 시작', '1시간 5분 후 시작'). 시작 시각 그 분은 '지금 시작', 지났으면 '10분 지남'
const getStartLabel = (lesson) => {
    const minutesUntilStart = getMinutesUntil(lesson.scheduled_started_at);
    if (minutesUntilStart > 0) return `${formatHourMinutes(minutesUntilStart)} 후 시작`;
    if (minutesUntilStart === 0) return '지금 시작';

    return `${formatHourMinutes(-minutesUntilStart)} 지남`;
};

// 카드 아래 줄의 수업 시간과 회차. 진행 중인 수업은 끝나는 시각까지 쓰고, 오늘 수업이 아니면 날짜를 붙인다
const formatNextLessonTime = (lesson, isInProgress) => {
    const time = isInProgress ? formatBookingTimeRange(lesson) : formatTime(lesson.scheduled_started_at);
    const dateTime = isToday(lesson.scheduled_started_at) ? time : `${formatMonthDay(lesson.scheduled_started_at)} ${time}`;

    return `${dateTime}, ${lesson.round}회차 PT`;
};

// 수업이 없을 때의 카드. notice: {message, linkLabel, href}
function EmptyLessonCard({notice}) {
    return (
        <section className={cardClassName}>
            <div className="flex min-w-0 flex-1 flex-col pt-[12px] pb-[17px]">
                <h2 className={`font-bold ${labelSmallClassName} ${cardSecondaryTextClassName}`}>다음 수업</h2>
                <p className={`mt-[11px] min-w-0 truncate ${titleClassName}`}>{notice.message}</p>
            </div>
            {/* Figma 버튼은 78px 이다. 문구가 길면('헬스장 추가') 글자 폭을 따라 넓어진다 */}
            <Link href={notice.href} className={`mt-[25px] min-w-[78px] px-[14.5px] ${outlineButtonClassName}`}>{notice.linkLabel}</Link>
        </section>
    );
}

// 수업 카드 (예정, 진행 중). lesson: next_lesson (LessonResource, center_user 포함)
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
                    {/* 회원 이름은 API 값이라 길면 이름만 말줄임하고 '회원' 은 남긴다. Figma 는 제목 줄(26px)과 아래 줄이 1px 겹쳐 있다 */}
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

// 받기 전 자리. 수업 카드와 같은 크기에 첫 줄, 제목, 아래 줄을 막대로 그린다 (버튼은 상태를 알고 나서 그린다)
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

// 수업이 없을 때 대신 보여 주는 문구와 버튼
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
    // 남은 시간('10분 후 시작')을 분마다 다시 그린다
    const currentMinute = useCurrentMinute();
    const nextLesson = home === undefined ? null : home.next_lesson;
    const isNextLessonOver = nextLesson !== null && nextLesson.status === LessonStatus.SCHEDULED && getMinutesUntil(nextLesson.scheduled_ended_at) <= 0;

    // 시작하지 않은 다음 수업의 예약 시간이 끝나면 다음 수업 카드, 강조 행, 일지 작성 뱃지가 바뀌어 다시 받는다
    // 서버 시각이 조금 늦어 같은 수업을 다시 주면 분이 바뀔 때 한 번 더 받는다
    useEffect(() => {
        if (!isNextLessonOver) return;
        queryClient.invalidateQueries({queryKey: trainerHomeQueryKey});
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']});
    }, [isNextLessonOver, currentMinute, queryClient]);

    if (!isChecked) return <NextLessonCardSkeleton/>;
    if (!hasCenter) return <EmptyLessonCard notice={emptyNotices.noCenter}/>;
    // 받기 실패 문구는 axiosInstance 가 띄운다. 받아 둔 내 정보를 다시 받는 동안에는 회원 쿼리가 멈춰 있어 받은 값이 없으면 자리를 그린다
    if (home === undefined || userCount === undefined) return isHomeError || isUserCountError ? null : <NextLessonCardSkeleton/>;
    if (userCount === 0) return <EmptyLessonCard notice={emptyNotices.noUsers}/>;
    if (home.next_lesson === null) return <EmptyLessonCard notice={emptyNotices.noSchedule}/>;

    return <LessonCard lesson={home.next_lesson}/>;
}
