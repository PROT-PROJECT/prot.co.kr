'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNoticeLink from "@/components/app/EmptyNoticeLink";
import {lessonRecordsQueryKey} from "@/components/trainer/LessonRecordSelect";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import ScheduleRow, {ScheduleRowSkeleton, toScheduleRow, getJournalAction} from "@/components/trainer/ScheduleRow";
import {LessonStatus} from "@/enums/statuses";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import useTrainerTodayLessonsQuery from "@/hooks/useTrainerTodayLessonsQuery";
import useTrainerUserCountQuery from "@/hooks/useTrainerUserCountQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_RECORDS_PATH, TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";
import {getTotal} from "@/lib/util/utils";

/*
 * 트레이너앱 홈(1:10657) 오늘의 일정 제목 줄과 목록 (03 화면별 API)
 * 제목 줄: 오늘의 일정, [지난 수업 기록](수정본 오늘 일정 작업 1005:8524, 다크 1005:8630), [전체](전체일정 1:11007)
 *   [지난 수업 기록]은 Figma 연결이 없지만 같은 이름의 화면(작성할 수업 선택 1005:7633)으로 들어오는 연결이 어디에도 없어 그 화면(/trainer/lessons/records)으로 간다
 *   등록 회원 없음 시안(1:11494)에는 지난 수업 기록이 없고 제목 줄이 40px 라 그 모습을 따른다. 근무 중인 센터가 없을 때도 같다
 * 행은 오늘 수업 목록(GET /api/trainer/lessons?date=오늘)을 전체일정과 같은 일정 행(ScheduleRow, toScheduleRow)으로 그리고, 수정본 홈에만 있는 표시를 더한다 (toTodayScheduleRow)
 *   행을 누르면 그 수업의 수업 상세 시트(LessonDetailSheet)를 띄운다 (Figma 에 없음, 사용자 지시 12-11. 일정 시간표의 수업 칸과 같은 시트)
 * 상태 시안: 담당 회원이 없으면(GET /api/trainer/users 의 meta.total 0) 홈 · 등록 회원 없음(1:11494), 회원은 있고 오늘 수업이 없으면 홈 · 오늘 일정 없음(1:11412) 안내를 그린다
 * 지금 센터가 없으면 수업, 회원 API 가 거절해서 부르지 않고 헬스장 추가로 가는 안내를 그린다 (Figma 에 없는 상태, 정해야할것 트레이너연동-6)
 */

// 오늘의 일정 자리에 대신 보여 주는 안내와 이동 링크
const emptyNotices = {
    noSchedule: {message: '오늘은 일정이 없어요\n빈 시간을 활용해볼까요?', linkLabel: '일정 바로가기', href: '/trainer/schedule'},
    noUsers: {message: '등록된 회원이 없어요\n코드를 회원님에게 공유해보세요!', linkLabel: '회원 추가하기', href: '/trainer/users/add'},
    // 근무 중인 헬스장이 없는 트레이너의 홈은 Figma 에 없어 같은 안내 모양으로 헬스장 추가로 보낸다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-6)
    noCenter: {message: '근무 중인 헬스장이 없어요\n헬스장을 추가해주세요!', linkLabel: '헬스장 추가하기', href: TRAINER_GYM_ADD_PATH},
};

// 목록과 안내의 위 여백. Figma 는 제목 줄 위에서 첫 행까지 55.23px, 안내까지 163.45px 이고 제목 줄은 44px(지난 수업 기록이 있을 때)나 40px 다
const listClassName = 'mt-[11.23px] flex flex-col gap-[8px] px-[20px]';

/*
 * 홈 오늘의 일정 행. 전체일정과 같은 행 값(toScheduleRow)에 수정본 홈(1:10657, 1:11230)에만 있는 표시를 더한다 (전체일정 1:11007 은 수정본에서도 그대로다)
 *   강조(Selected)는 다음 수업 카드의 수업(next_lesson)이다. 진행 중인 수업이 있으면 그 수업, 없으면 다음 예정 수업이다
 *   진행 중인 수업은 내용 앞에 '수업 중' 을 붙인다 ('수업 중 · 하체 · 11회차')
 *   예약 시간이 끝나도록 시작하지 않은 수업(is_start_missed)은 NEW 대신 '일지 작성' 뱃지를 단다
 *   끝났는데 일지를 보내지 않은 수업은 전체일정과 같이 할 일 뱃지를 단다
 * nextLessonId: 다음 수업 카드의 수업 id (없으면 null)
 */
const toTodayScheduleRow = (lesson, nextLessonId) => {
    const scheduleRow = toScheduleRow(lesson);
    const isStartMissed = lesson.is_start_missed === 1;
    const journalAction = lesson.status === LessonStatus.COMPLETED ? getJournalAction(lesson) : null;

    return {
        ...scheduleRow,
        detail: lesson.status === LessonStatus.IN_PROGRESS ? `수업 중 · ${scheduleRow.detail}` : scheduleRow.detail,
        isNew: scheduleRow.isNew && !isStartMissed,
        alertBadge: isStartMissed ? '일지 작성' : journalAction?.isUnsent ? journalAction.label : null,
        state: lesson.id === nextLessonId ? 'selected' : scheduleRow.state,
    };
};

// 제목 줄. hasPastLessonAction: 지난 수업 기록 버튼을 그릴지 (그리면 줄이 44px 이고 가운데 정렬, 아니면 40px 줄에 글자 아래를 맞춘다)
function TodayScheduleHeader({hasPastLessonAction}) {
    // 일지를 쓰지 않은 지난 수업 수. 한 건만 받고 meta.total 을 쓴다. 목록과 같은 키 아래라 일지를 저장하면 같이 갱신된다
    const {canLoadCenterData} = useTrainerCenterStatus();
    const {data: recordCount} = useQuery({
        queryKey: [...lessonRecordsQueryKey, 'count'],
        queryFn: () => trainerLessonsApi.records({per_page: 1}, {skipAlert: true, skipErrorPage: true}).then(response => response.data.meta.total),
        enabled: canLoadCenterData && hasPastLessonAction,
        staleTime: 0,
    });

    return (
        // 양 끝 정렬 줄이라 Figma 간격 변수는 쓰지 않는다
        <div className={`mt-[12px] flex justify-between gap-[12px] px-[30px] ${hasPastLessonAction ? 'h-[44px] items-center' : 'items-baseline pt-[14px]'}`}>
            <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">오늘의 일정</h2>
            <div className="flex items-center gap-[8px]">
                {/* PROT / Button (Kind=Quiet, Size=Small) */}
                {hasPastLessonAction && (
                    <Link href={LESSON_RECORDS_PATH} className="flex h-[44px] cursor-pointer items-center justify-center rounded-[12px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">
                        지난 수업 기록
                        {recordCount > 0 && <span className="ml-[4px] min-w-[18px] rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] px-[5px] leading-[18px] text-white">{recordCount > 99 ? '99+' : recordCount}</span>}
                    </Link>
                )}
                <Link href="/trainer/schedule/all" className="relative cursor-pointer font-medium whitespace-nowrap touch-target text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">전체</Link>
            </div>
        </div>
    );
}

// notice: emptyNotices 의 안내, hasPastLessonAction: 제목 줄이 44px 인지
function EmptyScheduleNotice({notice, hasPastLessonAction}) {
    return (
        // Figma 안내 묶음은 가운데에서 0.5px 오른쪽에 있다
        <div className={`flex flex-col items-center gap-[16px] pr-[20px] pl-[21px] ${hasPastLessonAction ? 'mt-[119.45px]' : 'mt-[123.45px]'}`}>
            <p className="text-center font-normal whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{notice.message}</p>
            <EmptyNoticeLink href={notice.href} className="pl-[4px]">{notice.linkLabel}</EmptyNoticeLink>
        </div>
    );
}

// 로딩 중 목록. 행 높이가 같은 자리 행 세 개를 그린다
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

// 강조할 행(다음 수업 카드의 수업) id. 홈 요약 받기에 실패했으면 강조 없이 그린다 (실패 문구는 axiosInstance 가 띄운다)
const getNextLessonId = (home) => (home === undefined || home.next_lesson === null ? null : home.next_lesson.id);

export default function TrainerTodaySchedule() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: lessons, isError: isLessonsError, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerTodayLessonsQuery(canLoadCenterData);
    const {data: userCount, isError: isUserCountError} = useTrainerUserCountQuery(canLoadCenterData);
    const {data: home, isError: isHomeError} = useTrainerHomeQuery();
    const lessonSheet = useLessonDetailSheet();
    // 지난 수업 기록은 담당 회원이 있는 센터에서만 그린다. 센터나 회원 수를 아직 모르면 많이 쓰이는 모습(버튼이 있는 줄)으로 그린다
    const hasPastLessonAction = !isChecked || (hasCenter && userCount !== 0);

    // 제목 줄 아래 목록이나 안내
    const renderContent = () => {
        if (!isChecked) return <TodayScheduleSkeleton/>;
        // 불러오기 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다
        if (!hasCenter) return <EmptyScheduleNotice notice={emptyNotices.noCenter} hasPastLessonAction={hasPastLessonAction}/>;
        // 받아 둔 내 정보를 다시 받는 동안에는 수업, 회원 쿼리가 멈춰 있어 받은 값이 없으면 자리를 그린다
        if (lessons === undefined || userCount === undefined) return isLessonsError || isUserCountError ? null : <TodayScheduleSkeleton/>;
        // 강조할 행을 알 때까지 기다린다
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
