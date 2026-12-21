'use client';

import useDragScroll from "@/hooks/useDragScroll";
import Skeleton from "@/components/app/Skeleton";
import {formatMonthDayWeekday, getMonthDayWeekday} from "@/lib/util/utils";

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const dateRowClassName = 'mt-[12px] -mb-[5.67px] flex gap-[10px] overflow-x-auto pb-[5.67px] scrollbar-hidden';

const dateClassName = 'relative flex h-[68px] w-[40px] flex-none flex-col items-center rounded-[10px] border pt-[6.67px] text-center whitespace-nowrap';

const selectedDateClassName = 'cursor-pointer border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const otherDateClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const closedDateClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-f6f6f6)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const selectedDateTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]';

const SKELETON_DATE_COUNT = 7;

const getDateClassName = (date, isSelected) => {
    if (isSelected) return selectedDateClassName;
    if (date.isClosed) return closedDateClassName;
    if (date.isPast) return `opacity-35 ${otherDateClassName}`;
    return `cursor-pointer ${otherDateClassName}`;
};

const getDayTextClassName = (date, isSelected) => {
    if (isSelected) return selectedDateTextClassName;
    if (date.isClosed) return 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';
    return primaryTextClassName;
};

export default function ScheduleDateSelect({dates, selectedDate, onSelect}) {
    const dragScrollRef = useDragScroll();

    return (
        <section>
            <h2 className={sectionTitleClassName}>날짜 선택</h2>
            <div ref={dragScrollRef} role="radiogroup" aria-label="날짜" className={dateRowClassName}>
                {dates.map(date => {
                    const isSelected = date.date === selectedDate;
                    const {day, weekday} = getMonthDayWeekday(date.date);
                    return (
                        <button key={date.date} type="button" role="radio" aria-checked={isSelected} aria-label={formatMonthDayWeekday(date.date)} disabled={date.isPast || date.isClosed} onClick={() => onSelect(date.date)} className={`${dateClassName} ${getDateClassName(date, isSelected)}`}>
                            <span className={`font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${isSelected ? selectedDateTextClassName : secondaryTextClassName}`}>{weekday}</span>
                            <span className={`mt-[3px] font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${getDayTextClassName(date, isSelected)}`}>{day}</span>
                            {date.isClosed && (
                                <span className="absolute inset-x-0 top-[54.67px] font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">마감</span>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

export function ScheduleDateSelectSkeleton() {
    return (
        <section aria-busy="true">
            <h2 className={sectionTitleClassName}>날짜 선택</h2>
            <div className={dateRowClassName}>
                {Array.from({length: SKELETON_DATE_COUNT}, (_, index) => (
                    <Skeleton key={index} className="h-[68px] w-[40px] flex-none rounded-[10px]"/>
                ))}
            </div>
        </section>
    );
}
