'use client';

import {useQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import Skeleton from "@/components/app/Skeleton";
import useSwipe from "@/hooks/useSwipe";
import ScheduleRow, {ScheduleRowSkeleton, getJournalAction, toScheduleRow} from "@/components/trainer/ScheduleRow";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import useNextLessonRefresh from "@/hooks/useNextLessonRefresh";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LessonStatus} from "@/enums/statuses";
import {addDays, formatDate, formatMonthDayWeekday, getMonthDayWeekday, getTotal, isDateText} from "@/lib/util/utils";

// 전체 일정 화면의 날짜 줄, 상태 칩(전체, 예정, 완료)과 일정 목록. Figma 전체일정(1:9603), 다크(31:29495)
// Figma 프로토타입에 날짜, 칩 연결은 없다. 시안에 고른 모습과 고르지 않은 모습이 모두 있어 눌러 고를 수 있게 한다
// 고른 날짜와 칩은 목록을 바꾸는 조건이라 주소(?date=, ?status=)에 둬서 뒤로가기, 새로고침에도 유지한다. 주소에 없으면 오늘, 전체다
// 날짜 칸 7개는 Figma 처럼 어제부터 센다 (고른 오늘이 두 번째 칸). 날짜 줄을 좌우로 밀면 7일씩 이전, 다음으로 넘긴다. 일정은 GET /api/trainer/lessons?date=&status= (전체는 status 없음, 예정 SCHEDULED, 완료 COMPLETED)
// 건수 요약은 응답 counts (칩과 상관없이 그날 전체 건수). '확인' 은 시작하지 않고 지난 수업(is_start_missed)인데 counts 에 없어 그날 예정 목록을 한 번에 받아 세고 '예정' 에서 뺀다
// 다음 수업(홈의 next_lesson)은 강조하고, 시작하지 않고 지난 수업은 '확인 필요' 를 단다
// 행은 홈 오늘의 일정과 같은 일정 행이다 (ScheduleRow, toScheduleRow, 정해야할것 트레이너연동-5). 누르면 그 수업의 수업 상세 시트(LessonDetailSheet)를 띄운다 (Figma 에 없음, 사용자 지시 12-11)
// Figma 는 목록을 506px 높이의 안쪽 스크롤로 그렸고 첫 행(08:00)이 위로 77.58px 스크롤된 모습이다. 문서 스크롤로 바꾸고 모든 행을 그린다
// 끝났는데 일지를 보내지 않은 수업은 날짜 칸 아래에 '미발송 N건', 행에 할 일(일지 작성, 이어서 작성, 회원에게 보내기)을 단다. 건수는 응답 unsent 다
// Figma 목록 아래(y 719.58)에 겹쳐 놓인 21:00 카드(PROT / Card Kind=Content 100, 예정 칩)는 목록의 21:00 행과 같은 일정을 다른 카드 모양으로 23:00 뒤에 그린 것이라 넣지 않는다

const dayCount = 7;

// 상태 칩 key 와 API status (전체는 보내지 않는다)
const statuses = [
    {key: 'all', label: '전체', status: undefined},
    {key: 'scheduled', label: '예정', status: LessonStatus.SCHEDULED},
    {key: 'done', label: '완료', status: LessonStatus.COMPLETED},
];

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 날짜 칸. 테두리 1.153px 안쪽 위 여백 6.407px, 요일과 날짜가 0.85px 겹친다
const dayClassName = 'flex h-[54.999px] min-w-0 cursor-pointer flex-col items-center rounded-[13.839px] border-[1.153px] pt-[6.407px] whitespace-nowrap';

const selectedDayClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherDayClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Badge (Size=Small). Figma 수정본은 높이 32px, 글자가 Label small SemiBold(12px)이고 바깥 테두리에서 8px 안쪽에 있다 (테두리 1.153px + 6.847px)
const statusClassName = 'flex h-[32px] cursor-pointer items-center justify-center rounded-[115.327px] border-[1.153px] px-[6.847px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const selectedStatusClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherStatusClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] drop-shadow-[0px_1.153px_1.153px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:drop-shadow-none';

const summaryClassName = `mt-[4.58px] min-w-0 truncate font-semibold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const listClassName = 'mt-[20.142px] flex flex-col gap-[8px] px-[20px]';

const toAllScheduleRow = (lesson, nextLessonId) => {
    const scheduleRow = toScheduleRow(lesson);
    const isStartMissed = lesson.is_start_missed === 1;
    const journalAction = lesson.status === LessonStatus.COMPLETED ? getJournalAction(lesson) : null;

    return {
        ...scheduleRow,
        isNew: scheduleRow.isNew && !isStartMissed,
        alertBadge: isStartMissed ? '확인 필요' : journalAction?.isUnsent ? journalAction.label : null,
        state: lesson.id === nextLessonId ? 'selected' : scheduleRow.state,
    };
};

// 어제부터 7일씩 끊은 칸 가운데 date 가 든 7일 (Y-m-d)
const getDays = (today, date) => {
    const passed = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
    const start = addDays(today, Math.floor((passed + 1) / dayCount) * dayCount - 1);

    return Array.from({length: dayCount}, (_, index) => addDays(start, index));
};

export default function AllScheduleBoard() {
    const today = formatDate(new Date());
    const {form, setForm} = useQueryForm({date: today, status: 'all'});
    // 주소에 날짜가 아닌 값이나 없는 칩이 들어오면 오늘, 전체를 고른다
    const selectedDate = isDateText(form.date) ? form.date : today;
    const days = getDays(today, selectedDate);
    const showDays = (offset) => setForm({date: addDays(selectedDate, offset * dayCount)});
    const swipeHandlers = useSwipe(() => showDays(-1), () => showDays(1));
    const selectedStatus = statuses.find(status => status.key === form.status) ?? statuses[0];
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const lessonSheet = useLessonDetailSheet();

    // 수업을 시작, 종료하면 ['trainer', 'lessons'] 로 무효화한다 (홈 오늘의 일정과 같은 useTrainerLessonsQuery)
    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerLessonsQuery({date: selectedDate, status: selectedStatus.status}, canLoadCenterData);
    // 날짜나 칩을 바꾸면 새 값이 올 때까지 이전 값(keepPreviousData) 대신 받기 전 자리를 그린다
    const isListPending = !isChecked || (hasCenter && (data === undefined || isPlaceholderData) && !isError);
    // 건수 요약은 시점이 다른 두 응답을 빼지 않게 '확인'(예약 시간이 지났는데 시작하지 않은 수업)까지 한 응답에서 만든다
    const {data: summary, isError: isSummaryError} = useQuery({
        queryKey: ['trainer', 'lessons', 'missed', selectedDate],
        // 하루 수업은 30분 단위라 100건을 넘지 않는다
        queryFn: () => trainerLessonsApi.index({date: selectedDate, status: LessonStatus.SCHEDULED, per_page: 100}).then(response => ({...response.data.counts, missed: response.data.data.filter(lesson => lesson.is_start_missed === 1).length})),
        enabled: canLoadCenterData,
        // 날짜를 바꾸면 이전 날짜의 건수를 그리지 않는다
        placeholderData: undefined,
    });
    // 날짜 줄 7일의 일지 미발송 건수. 일지를 보내면 ['trainer', 'lessons'] 무효화로 다시 센다
    const {data: unsentByDate} = useQuery({
        queryKey: ['trainer', 'lessons', 'unsent', days[0]],
        queryFn: () => trainerLessonsApi.index({unsent_from: days[0], unsent_to: days[dayCount - 1], per_page: 1}).then(response => response.data.unsent ?? {}),
        enabled: canLoadCenterData,
        placeholderData: undefined,
    });
    // 센터가 없으면 캐시에 남은 그 전 건수를 그리지 않는다
    const counts = hasCenter ? summary : undefined;
    const {data: home} = useTrainerHomeQuery();
    useNextLessonRefresh(home?.next_lesson);
    const nextLessonId = home?.next_lesson?.id ?? null;

    return (
        <main>
            <div {...swipeHandlers} role="radiogroup" aria-label="날짜" className="mt-[19px] grid grid-cols-7 gap-[6px] px-[20px]">
                {days.map(date => {
                    const isSelected = date === selectedDate;
                    const {day, weekday} = getMonthDayWeekday(date);
                    const unsent = hasCenter ? unsentByDate?.[date] : undefined;

                    return (
                        <div key={date} className="flex min-w-0 flex-col items-stretch">
                            <button type="button" role="radio" aria-checked={isSelected} aria-label={unsent ? `${weekday} ${day}일, 일지 미발송 ${unsent}건` : undefined} onClick={() => setForm({date})} className={`${dayClassName} ${isSelected ? selectedDayClassName : otherDayClassName}`}>
                                {/* 고르지 않은 칸의 요일은 82% 투명도다. 다크 시안의 고른 칸 요일만 #171717 이다 */}
                                <span className={`font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${isSelected ? 'dark:text-[color:var(--prot-dark-text-on-brand-contrast)]' : 'opacity-82'}`}>{weekday}</span>
                                <span className={`-mt-[0.85px] font-extrabold ${bodySmallClassName}`}>{day}</span>
                            </button>
                            {unsent > 0 && <span aria-hidden="true" className="mt-[3px] text-center text-[10px] leading-[12px] font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">미발송<br/>{unsent}건</span>}
                        </div>
                    );
                })}
            </div>

            {/* 양 끝 정렬 줄이라 Figma 간격 변수는 쓰지 않는다. 건수 요약은 Figma 에서 화면 오른쪽 12.07px 까지 나와 있다 */}
            <div className="mt-[26.99px] flex items-start justify-between gap-[12px] pr-[12.07px] pl-[22px]">
                <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{formatMonthDayWeekday(selectedDate)}</h2>
                {counts !== undefined && (
                    <p className={summaryClassName}>{`총 ${counts.total}건 · 완료 ${counts.completed} · 확인 ${counts.missed} · 예정 ${counts.scheduled - counts.missed}`}</p>
                )}
                {counts === undefined && (!isChecked || (hasCenter && !isSummaryError)) && (
                    // 건수 요약(14px 글자, 20px 줄) 자리
                    <Skeleton className="mt-[7.58px] h-[14px] w-[130px] flex-none rounded-[4px]"/>
                )}
            </div>

            <div role="radiogroup" aria-label="상태" className="mt-[14.72px] flex gap-[8px] px-[20px]">
                {statuses.map(status => {
                    const isSelected = status.key === selectedStatus.key;

                    return (
                        <button key={status.key} type="button" role="radio" aria-checked={isSelected} onClick={() => setForm({status: status.key})} className={`${statusClassName} ${isSelected ? selectedStatusClassName : otherStatusClassName}`}>
                            {status.label}
                        </button>
                    );
                })}
            </div>

            {isListPending && (
                <ul aria-busy="true" className={listClassName}>
                    {[1, 2, 3, 4].map(key => (
                        <li key={key}>
                            <ScheduleRowSkeleton/>
                        </li>
                    ))}
                </ul>
            )}

            {isChecked && !hasCenter && <NoCenterNotice className="mt-[20.142px] px-[20px]"/>}

            {/* 불러오기 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다 */}
            {!isListPending && hasCenter && data !== undefined && (getTotal(data) === 0 ? (
                <EmptyNotice className="mt-[20.142px] px-[20px]">일정이 없어요</EmptyNotice>
            ) : (
                <>
                    <ul className={listClassName}>
                        <InfiniteList data={data} renderer={lesson => (
                            <li key={lesson.id}>
                                <ScheduleRow schedule={toAllScheduleRow(lesson, nextLessonId)} onClick={() => lessonSheet.open(lesson)}/>
                            </li>
                        )}/>
                    </ul>
                    <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                </>
            ))}

            <LessonDetailSheet {...lessonSheet.sheetProps}/>
        </main>
    );
}
