'use client';

import {useEffect, useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {addMonths, formatYearMonth, getCalendarDays} from "@/lib/util/utils";

const gridClassName = 'grid grid-cols-7';

const sundayClassName = 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]';
const saturdayClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const getDayColorClassName = (columnIndex) => {
    if (columnIndex === 0) return sundayClassName;
    if (columnIndex === 6) return saturdayClassName;
    return primaryTextClassName;
};

const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토'];

const rangeBandClassName = 'absolute inset-y-[3px] bg-[var(--prot-color-brand-primary-alpha-10)] dark:bg-[var(--prot-dark-brand-tint)]';

const dayCircleClassName = 'relative flex size-[34px] items-center justify-center rounded-[var(--prot-shared-cornerradius-999,999px)] border font-medium';
const edgeDayClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const todayClassName = 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';

const getOrderedRange = (firstDate, secondDate) => (firstDate <= secondDate
    ? {started_at: firstDate, ended_at: secondDate}
    : {started_at: secondDate, ended_at: firstDate});

const getBandPositionClassName = (date, range) => {
    if (range === null || range.started_at === range.ended_at) return null;
    if (date < range.started_at || date > range.ended_at) return null;
    if (date === range.started_at) return 'right-0 left-1/2';
    if (date === range.ended_at) return 'right-1/2 left-0';

    return 'inset-x-0';
};

export default function PeriodCalendar({id, appliedRange, today, onApply, className = ''}) {
    const panelRef = useRef(null);
    const thisMonth = today.slice(0, 7);
    const [month, setMonth] = useState(appliedRange === null ? thisMonth : appliedRange.ended_at.slice(0, 7));
    const [pickedStartedAt, setPickedStartedAt] = useState(null);
    const [hoveredDate, setHoveredDate] = useState(null);

    useEffect(() => {
        panelRef.current.focus({preventScroll: true});
    }, []);

    const highlightedRange = pickedStartedAt === null ? appliedRange : getOrderedRange(pickedStartedAt, hoveredDate ?? pickedStartedAt);
    const isNextMonthBlocked = month >= thisMonth;

    const selectDate = (date) => {
        if (pickedStartedAt === null) {
            setPickedStartedAt(date);
            return;
        }
        onApply(getOrderedRange(pickedStartedAt, date));
    };

    return (
        <div
            id={id}
            ref={panelRef}
            role="dialog"
            aria-label="기간 선택"
            tabIndex={-1}
            className={`w-[320px] px-[16px] pt-[16px] pb-[14px] outline-none ${cardClassName} ${className}`}
        >
            <div className="flex items-center justify-between">
                <MonthMoveButton label="이전 달" onClick={() => setMonth(addMonths(month, -1))}/>
                <h2 aria-live="polite" className={`font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatYearMonth(month)}</h2>
                <MonthMoveButton label="다음 달" onClick={() => setMonth(addMonths(month, 1))} disabled={isNextMonthBlocked} iconClassName="rotate-180 -scale-y-100"/>
            </div>

            <div className={`mt-[14px] ${gridClassName}`}>
                {weekdayLabels.map((label, index) => (
                    <span key={label} className={`text-center font-medium ${bodySmallClassName} ${getDayColorClassName(index)}`}>{label}</span>
                ))}
            </div>

            <div className={`mt-[6px] ${gridClassName}`} onMouseLeave={() => setHoveredDate(null)}>
                {getCalendarDays(month).map((calendarDay, index) => {
                    if (calendarDay === null) return <span key={`empty-${index}`} className="h-[40px]"/>;

                    const {date, day} = calendarDay;
                    const isFuture = date > today;
                    const isEdge = highlightedRange !== null && (date === highlightedRange.started_at || date === highlightedRange.ended_at);
                    const bandPositionClassName = getBandPositionClassName(date, highlightedRange);
                    let circleStateClassName = `border-transparent ${isFuture ? 'opacity-30' : ''} ${getDayColorClassName(index % 7)}`;
                    if (isEdge) circleStateClassName = edgeDayClassName;
                    else if (date === today) circleStateClassName = `${todayClassName} ${getDayColorClassName(index % 7)}`;

                    return (
                        <button
                            key={date}
                            type="button"
                            aria-label={`${formatYearMonth(month)} ${day}일`}
                            aria-pressed={isEdge}
                            aria-current={date === today ? 'date' : undefined}
                            disabled={isFuture}
                            onClick={() => selectDate(date)}
                            onMouseEnter={() => setHoveredDate(date)}
                            onFocus={() => setHoveredDate(date)}
                            className="relative flex h-[40px] cursor-pointer items-center justify-center disabled:cursor-default"
                        >
                            {bandPositionClassName !== null && <span aria-hidden="true" className={`${rangeBandClassName} ${bandPositionClassName}`}/>}
                            <span className={`${dayCircleClassName} ${bodySmallClassName} ${circleStateClassName}`}>{day}</span>
                        </button>
                    );
                })}
            </div>

            <p aria-live="polite" className={`mt-[8px] text-center font-normal ${captionClassName} ${secondaryTextClassName}`}>
                {pickedStartedAt === null ? '시작일과 종료일을 차례로 선택해주세요.' : '종료일을 선택해주세요.'}
            </p>
        </div>
    );
}

function MonthMoveButton({label, onClick, disabled = false, iconClassName = ''}) {
    return (
        <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="relative block size-[22px] flex-none cursor-pointer touch-target disabled:cursor-default disabled:opacity-30">
            <ThemeImg className={iconClassName} src="/images/app-common/icon_chevron_left.svg" darkSrc="/images/app-common/icon_chevron_left_dark.svg" width={22} height={22} alt=""/>
        </button>
    );
}
