'use client';

import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import Skeleton from "@/components/app/Skeleton";
import ScheduleRow, {ScheduleRowSkeleton, toScheduleRow} from "@/components/trainer/ScheduleRow";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {LessonStatus} from "@/enums/statuses";
import {addDays, formatDate, formatMonthDayWeekday, getMonthDayWeekday, getTotal} from "@/lib/util/utils";

const dayCount = 7;

const statuses = [
    {key: 'all', label: '전체', status: undefined},
    {key: 'scheduled', label: '예정', status: LessonStatus.SCHEDULED},
    {key: 'done', label: '완료', status: LessonStatus.COMPLETED},
];

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const dayClassName = 'flex h-[54.999px] min-w-0 cursor-pointer flex-col items-center rounded-[13.839px] border-[1.153px] pt-[6.407px] whitespace-nowrap';

const selectedDayClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherDayClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const statusClassName = 'flex h-[32px] cursor-pointer items-center justify-center rounded-[115.327px] border-[1.153px] px-[6.847px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const selectedStatusClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherStatusClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] drop-shadow-[0px_1.153px_1.153px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:drop-shadow-none';

const summaryClassName = `mt-[4.58px] min-w-0 truncate font-semibold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const listClassName = 'mt-[20.142px] flex flex-col gap-[8px] px-[20px]';

const getDays = () => {
    const today = formatDate(new Date());

    return Array.from({length: dayCount}, (_, index) => addDays(today, index));
};

export default function AllScheduleBoard() {
    const days = getDays();
    const {form, setForm} = useQueryForm({date: days[0], status: 'all'});
    const selectedDate = days.includes(form.date) ? form.date : days[0];
    const selectedStatus = statuses.find(status => status.key === form.status) ?? statuses[0];
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const lessonSheet = useLessonDetailSheet();

    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerLessonsQuery({date: selectedDate, status: selectedStatus.status}, canLoadCenterData);
    const isListPending = !isChecked || (hasCenter && (data === undefined || isPlaceholderData) && !isError);
    const counts = !hasCenter || data === undefined || isPlaceholderData ? null : data.pages[0].counts;

    return (
        <main>
            <div role="radiogroup" aria-label="날짜" className="mt-[19px] grid grid-cols-7 gap-[6px] px-[20px]">
                {days.map(date => {
                    const isSelected = date === selectedDate;
                    const {day, weekday} = getMonthDayWeekday(date);

                    return (
                        <button key={date} type="button" role="radio" aria-checked={isSelected} onClick={() => setForm({date})} className={`${dayClassName} ${isSelected ? selectedDayClassName : otherDayClassName}`}>
                            <span className={`font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${isSelected ? 'dark:text-[color:var(--prot-dark-text-on-brand-contrast)]' : 'opacity-82'}`}>{weekday}</span>
                            <span className={`-mt-[0.85px] font-extrabold ${bodySmallClassName}`}>{day}</span>
                        </button>
                    );
                })}
            </div>

            <div className="mt-[26.99px] flex items-start justify-between gap-[12px] pr-[12.07px] pl-[22px]">
                <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{formatMonthDayWeekday(selectedDate)}</h2>
                {counts !== null && (
                    <p className={summaryClassName}>{`총 ${counts.total}건, 완료 ${counts.completed}, 예정 ${counts.scheduled}`}</p>
                )}
                {counts === null && isListPending && (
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
