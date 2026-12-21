'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import trainersApi from "@/lib/api/trainersApi";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {addDays, formatDate, formatTime, getMinutesOfDay, getMonthDayWeekday, isNotFoundError} from "@/lib/util/utils";

const weekdayColumns = [
    {label: '월', columnClassName: 'col-start-2'},
    {label: '화', columnClassName: 'col-start-3'},
    {label: '수', columnClassName: 'col-start-4'},
    {label: '목', columnClassName: 'col-start-5'},
    {label: '금', columnClassName: 'col-start-6'},
    {label: '토', columnClassName: 'col-start-7'},
    {label: '일', columnClassName: 'col-start-8'},
];

const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

const HOUR_ROW_HEIGHT = 26;
const FIRST_HOUR_MINUTES = hours[0] * 60;

const skeletonCells = [
    {dayIndex: 0, start_time: '09:00', end_time: '12:00'},
    {dayIndex: 0, start_time: '14:00', end_time: '18:00'},
    {dayIndex: 2, start_time: '09:00', end_time: '12:00'},
    {dayIndex: 2, start_time: '19:00', end_time: '22:00'},
    {dayIndex: 3, start_time: '07:00', end_time: '12:00'},
    {dayIndex: 4, start_time: '09:00', end_time: '12:00'},
    {dayIndex: 4, start_time: '15:00', end_time: '21:00'},
    {dayIndex: 5, start_time: '10:00', end_time: '14:00'},
];

const getCellStyle = (cell) => {
    const startMinutes = Math.max(getMinutesOfDay(cell.start_time), FIRST_HOUR_MINUTES);
    const endMinutes = getMinutesOfDay(cell.end_time);

    return {
        marginTop: `${(startMinutes - FIRST_HOUR_MINUTES) / 60 * HOUR_ROW_HEIGHT}px`,
        height: `${(endMinutes - startMinutes) / 60 * HOUR_ROW_HEIGHT}px`,
    };
};

const isVisibleCell = (cell) => getMinutesOfDay(cell.end_time) > FIRST_HOUR_MINUTES;

const isPassedCell = (cell, today, nowTime) => cell.date < today || (cell.date === today && getMinutesOfDay(cell.end_time) <= getMinutesOfDay(nowTime));

const splitAtNow = (availability, today, nowTime) => {
    if (isPassedCell(availability, today, nowTime)) return {past: availability, upcoming: null};
    if (availability.date > today || getMinutesOfDay(availability.start_time) >= getMinutesOfDay(nowTime)) return {past: null, upcoming: availability};

    return {past: {...availability, end_time: nowTime}, upcoming: {...availability, start_time: nowTime}};
};

const mergeClosedCells = (closedCells) => closedCells.reduce((mergedCells, cell) => {
    const lastCell = mergedCells.at(-1);

    if (lastCell && lastCell.date === cell.date && cell.start_time <= lastCell.end_time) {
        return [...mergedCells.slice(0, -1), {...lastCell, end_time: cell.end_time > lastCell.end_time ? cell.end_time : lastCell.end_time}];
    }

    return [...mergedCells, cell];
}, []);

const isFullyClosed = (availability, mergedClosedCells) => mergedClosedCells.some(closed => closed.date === availability.date && closed.start_time <= availability.start_time && closed.end_time >= availability.end_time);

const isOverlapping = (cell, otherCell) => cell.date === otherCell.date && cell.start_time < otherCell.end_time && otherCell.start_time < cell.end_time;

const gridColumnsClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

const lineClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const boardClassName = 'relative mx-[20px] mt-[42px] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

const headerRowClassName = `${gridColumnsClassName} h-[56.571px] border-b-[0.571px] ${lineClassName}`;

const headerCellClassName = 'flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] self-start pt-[var(--prot-shared-paddingtop-8,8px)] pb-[var(--prot-shared-paddingbottom-8,8px)] whitespace-nowrap';

const highlightedHeaderCellClassName = 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';

const weekdayTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const highlightedTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const dateTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const overlayClassName = `pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`;

const grayCellClassName = 'rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-supporting-f6f6f6)] dark:bg-[var(--prot-dark-background-secondary)]';
const solidBorderClassName = 'border-solid border-[var(--prot-color-supporting-e9e9e9)] dark:border-[var(--prot-dark-border-default)]';
const dashedBorderClassName = 'border-dashed border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';

const availabilityCellBaseClassName = 'relative row-start-1 self-start border';
const upcomingAvailabilityClassName = 'rounded-[var(--prot-shared-cornerradius-6,6px)] border-dashed border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-4)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';
const pastAvailabilityClassName = `${grayCellClassName} ${solidBorderClassName}`;

export default function TrainerWeekSchedule({trainerId}) {
    const {data: schedule, isLoading, isError, error} = useQuery({
        queryKey: ['availabilities', Number(trainerId)],
        queryFn: () => trainersApi.availabilities(trainerId, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
    });

    if (isLoading) {
        return (
            <>
                <TrainerWeekScheduleSkeleton/>
                <ScheduleLegend/>
            </>
        );
    }

    if (isError && isNotFoundError(error)) return <EmptyNotice className="mx-[20px] mt-[24px]">탈퇴한 트레이너예요</EmptyNotice>;

    if (isError) return null;

    const weekDates = weekdayColumns.map((_, index) => addDays(schedule.started_on, index));
    const today = formatDate(new Date());
    const nowTime = formatTime(new Date());
    const getColumnClassName = (date) => weekdayColumns[weekDates.indexOf(date)].columnClassName;

    const closedCells = mergeClosedCells(schedule.closed).filter(isVisibleCell);
    const fullyClosedAvailabilities = schedule.availabilities.filter(availability => isFullyClosed(availability, closedCells));
    const openAvailabilities = schedule.availabilities.filter(availability => !fullyClosedAvailabilities.includes(availability) && isVisibleCell(availability));
    const splitAvailabilities = openAvailabilities.map(availability => splitAtNow(availability, today, nowTime));
    const pastAvailabilities = splitAvailabilities.map(parts => parts.past).filter(past => past !== null && isVisibleCell(past));
    const upcomingAvailabilities = splitAvailabilities.map(parts => parts.upcoming).filter(upcoming => upcoming !== null);

    return (
        <>
            <div className={boardClassName}>
                <div className={headerRowClassName}>
                    <div/>
                    {weekDates.map((date, index) => {
                        const isToday = date === today;
                        return (
                            <div key={date} className={`${headerCellClassName} ${isToday ? highlightedHeaderCellClassName : ''}`}>
                                <span className={`font-bold ${captionClassName} ${isToday ? highlightedTextClassName : weekdayTextClassName}`}>{weekdayColumns[index].label}</span>
                                <span className={`font-extrabold ${bodySmallClassName} ${isToday ? highlightedTextClassName : dateTextClassName}`}>{getMonthDayWeekday(date).day}</span>
                            </div>
                        );
                    })}
                </div>

                <HourRows highlightedIndex={weekDates.indexOf(today)}/>

                <div className={overlayClassName}>
                    {pastAvailabilities.map(cell => (
                        <div key={`available-${cell.date}-${cell.start_time}`} style={getCellStyle(cell)} className={`${availabilityCellBaseClassName} ${pastAvailabilityClassName} ${getColumnClassName(cell.date)}`}/>
                    ))}
                    {closedCells.map(cell => {
                        const isDashed = !isPassedCell(cell, today, nowTime) && fullyClosedAvailabilities.some(availability => isOverlapping(cell, availability));
                        return (
                            <div key={`closed-${cell.date}-${cell.start_time}`} style={getCellStyle(cell)} className={`relative row-start-1 flex items-center justify-center self-start border dark:z-[1] ${grayCellClassName} ${getColumnClassName(cell.date)} ${isDashed ? dashedBorderClassName : solidBorderClassName}`}>
                                <span className={`font-extrabold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>마감</span>
                            </div>
                        );
                    })}
                    {upcomingAvailabilities.map(cell => (
                        <div key={`available-${cell.date}-${cell.start_time}`} style={getCellStyle(cell)} className={`${availabilityCellBaseClassName} ${upcomingAvailabilityClassName} ${getColumnClassName(cell.date)}`}/>
                    ))}
                </div>
            </div>
            <ScheduleLegend/>
        </>
    );
}

function ScheduleLegend() {
    return (
        <div className="mt-[14px] flex flex-wrap pt-[1.97px] pr-[24.19px] pl-[23.81px]">
            <span className="flex h-[13px] items-center gap-[5px]">
                <span className="h-[10px] w-[14px] flex-none rounded-[3px] border border-dashed border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fff8f7)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-text-secondary)]"/>
                <span className={`font-normal whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>예약 가능</span>
            </span>
        </div>
    );
}

function HourRows({highlightedIndex}) {
    return (
        <div>
            {hours.map(hour => (
                <div key={hour} className={`${gridColumnsClassName} h-[26px] border-b-[0.571px] last:border-b-0 ${lineClassName}`}>
                    <span className={`pt-[var(--prot-shared-paddingtop-2,2px)] pr-[var(--prot-shared-paddingright-4,4px)] text-right font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>{hour}</span>
                    {weekdayColumns.map((column, index) => (
                        <div key={column.label} className={`border-l-[0.571px] ${lineClassName} ${index === highlightedIndex ? 'bg-[var(--prot-color-brand-primary-alpha-2)] dark:bg-[var(--prot-dark-surface-elevated)]' : ''}`}/>
                    ))}
                </div>
            ))}
        </div>
    );
}

function TrainerWeekScheduleSkeleton() {
    return (
        <div aria-busy="true" className={boardClassName}>
            <div className={headerRowClassName}>
                <div/>
                {weekdayColumns.map(column => (
                    <div key={column.label} className={headerCellClassName}>
                        <span className={`font-bold ${captionClassName} ${weekdayTextClassName}`}>{column.label}</span>
                        <div className="py-[3px]">
                            <Skeleton className="h-[14px] w-[16px] rounded-[4px]"/>
                        </div>
                    </div>
                ))}
            </div>

            <HourRows highlightedIndex={-1}/>

            <div className={overlayClassName}>
                {skeletonCells.map(cell => (
                    <div key={`${cell.dayIndex}-${cell.start_time}`} style={getCellStyle(cell)} className={`row-start-1 self-start ${weekdayColumns[cell.dayIndex].columnClassName}`}>
                        <Skeleton className="size-full rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                    </div>
                ))}
            </div>
        </div>
    );
}
