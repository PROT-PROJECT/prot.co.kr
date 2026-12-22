'use client';

import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import Skeleton from "@/components/app/Skeleton";
import PeriodArrow from "@/components/trainer/PeriodArrow";
import useSwipe from "@/hooks/useSwipe";
import ScheduleRow, {ScheduleRowSkeleton, toScheduleRow} from "@/components/trainer/ScheduleRow";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {LessonStatus} from "@/enums/statuses";
import {addDays, formatDate, formatMonthDayWeekday, getTotal, getWeekStartDate, isDateText} from "@/lib/util/utils";

// 전체 일정 화면의 월 달력, 상태 칩(전체, 예정, 완료)과 일정 목록. Figma 전체일정(1:9603), 다크(31:29495)
// Figma 프로토타입에 날짜, 칩 연결은 없다. 시안에 고른 모습과 고르지 않은 모습이 모두 있어 눌러 고를 수 있게 한다
// 고른 날짜와 칩은 목록을 바꾸는 조건이라 주소(?date=, ?status=)에 둬서 뒤로가기, 새로고침에도 유지한다. 주소에 없으면 오늘, 전체다
// 날짜는 월 단위 달력에서 고르고, 좌우로 밀거나 화살표를 눌러 이전, 다음 달로 간다 (디자인 피드백). 일정은 GET /api/trainer/lessons?date=&status= (전체는 status 없음, 예정 SCHEDULED, 완료 COMPLETED)
// 건수 요약은 응답 counts (칩과 상관없이 그날 전체 건수). Figma 의 가운뎃점은 쉼표로 쓴다 (정해야할것 연동-6)
// 행은 홈 오늘의 일정과 같은 일정 행이다 (ScheduleRow, toScheduleRow, 정해야할것 트레이너연동-5). 누르면 그 수업의 수업 상세 시트(LessonDetailSheet)를 띄운다 (Figma 에 없음, 사용자 지시 12-11)
// Figma 는 목록을 506px 높이의 안쪽 스크롤로 그렸고 첫 행(08:00)이 위로 77.58px 스크롤된 모습이다. 문서 스크롤로 바꾸고 모든 행을 그린다
// Figma 목록 아래(y 719.58)에 겹쳐 놓인 21:00 카드(PROT / Card Kind=Content 100, 예정 칩)는 목록의 21:00 행과 같은 일정을 다른 카드 모양으로 23:00 뒤에 그린 것이라 넣지 않는다

const weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

// 상태 칩 key 와 API status (전체는 보내지 않는다)
const statuses = [
    {key: 'all', label: '전체', status: undefined},
    {key: 'scheduled', label: '예정', status: LessonStatus.SCHEDULED},
    {key: 'done', label: '완료', status: LessonStatus.COMPLETED},
];

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const dayClassName = 'flex h-[40px] min-w-0 cursor-pointer items-center justify-center rounded-[13.839px] border-[1.153px] font-extrabold';

const selectedDayClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const todayClassName = 'border-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const otherDayClassName = 'border-transparent text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Badge (Size=Small). Figma 수정본은 높이 32px, 글자가 Label small SemiBold(12px)이고 바깥 테두리에서 8px 안쪽에 있다 (테두리 1.153px + 6.847px)
const statusClassName = 'flex h-[32px] cursor-pointer items-center justify-center rounded-[115.327px] border-[1.153px] px-[6.847px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const selectedStatusClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherStatusClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] drop-shadow-[0px_1.153px_1.153px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:drop-shadow-none';

const summaryClassName = `mt-[4.58px] min-w-0 truncate font-semibold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const listClassName = 'mt-[20.142px] flex flex-col gap-[8px] px-[20px]';

// date 가 있는 달의 달력 칸. 월요일부터 6주 안에서 그 달의 날짜만 Y-m-d 로 두고 앞뒤 빈 칸은 null 이다
const getMonthCells = (date) => {
    const month = date.slice(0, 7);
    const start = getWeekStartDate(`${month}-01`);
    const cells = Array.from({length: 42}, (_, index) => addDays(start, index)).map(day => (day.startsWith(month) ? day : null));

    return cells.slice(0, cells.findLastIndex(Boolean) + 1);
};

// 이전(-1), 다음(1) 달의 1일
const shiftMonth = (date, offset) => {
    const [year, month] = date.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 10);
};

export default function AllScheduleBoard() {
    const today = formatDate(new Date());
    const {form, setForm} = useQueryForm({date: today, status: 'all'});
    // 주소에 날짜가 아닌 값이나 없는 칩이 들어오면 오늘, 전체를 고른다
    const selectedDate = isDateText(form.date) ? form.date : today;
    const showMonth = (offset) => setForm({date: shiftMonth(selectedDate, offset)});
    const swipeHandlers = useSwipe(() => showMonth(-1), () => showMonth(1));
    const selectedStatus = statuses.find(status => status.key === form.status) ?? statuses[0];
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const lessonSheet = useLessonDetailSheet();

    // 수업을 시작, 종료하면 ['trainer', 'lessons'] 로 무효화한다 (홈 오늘의 일정과 같은 useTrainerLessonsQuery)
    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerLessonsQuery({date: selectedDate, status: selectedStatus.status}, canLoadCenterData);
    // 날짜나 칩을 바꾸면 새 값이 올 때까지 이전 값(keepPreviousData) 대신 받기 전 자리를 그린다
    const isListPending = !isChecked || (hasCenter && (data === undefined || isPlaceholderData) && !isError);
    // 센터가 없으면 캐시에 남은 그 전 건수를 그리지 않는다
    const counts = !hasCenter || data === undefined || isPlaceholderData ? null : data.pages[0].counts;

    return (
        <main>
            <div {...swipeHandlers} className="mt-[12px] px-[20px]">
                <div className="flex items-center justify-between">
                    <PeriodArrow label="이전 달" onClick={() => showMonth(-1)}/>
                    <p aria-live="polite" className={`font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{`${selectedDate.slice(0, 4)}년 ${Number(selectedDate.slice(5, 7))}월`}</p>
                    <PeriodArrow label="다음 달" isNext onClick={() => showMonth(1)}/>
                </div>
                <div role="radiogroup" aria-label="날짜" className={`mt-[4px] grid grid-cols-7 gap-[2px] ${bodySmallClassName}`}>
                    {weekdayLabels.map(weekday => (
                        <span key={weekday} aria-hidden="true" className="text-center font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{weekday}</span>
                    ))}
                    {getMonthCells(selectedDate).map((date, index) => {
                        if (date === null) return <span key={index}/>;
                        const isSelected = date === selectedDate;

                        return (
                            <button key={date} type="button" role="radio" aria-checked={isSelected} aria-label={formatMonthDayWeekday(date)} onClick={() => setForm({date})} className={`${dayClassName} ${isSelected ? selectedDayClassName : date === today ? todayClassName : otherDayClassName}`}>
                                {Number(date.slice(8))}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 양 끝 정렬 줄이라 Figma 간격 변수는 쓰지 않는다. 건수 요약은 Figma 에서 화면 오른쪽 12.07px 까지 나와 있다 */}
            <div className="mt-[26.99px] flex items-start justify-between gap-[12px] pr-[12.07px] pl-[22px]">
                <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{formatMonthDayWeekday(selectedDate)}</h2>
                {counts !== null && (
                    <p className={summaryClassName}>{`총 ${counts.total}건, 완료 ${counts.completed}, 예정 ${counts.scheduled}`}</p>
                )}
                {counts === null && isListPending && (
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
                                <ScheduleRow schedule={toScheduleRow(lesson)} onClick={() => lessonSheet.open(lesson)}/>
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
