'use client';

import {useEffect, useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {addMonths, formatYearMonth, getCalendarDays} from "@/lib/util/utils";

// 대표 웹 기간 버튼을 누르면 버튼 아래에 펼치는 기간 선택 달력 (PeriodPicker 가 띄운다. 대시보드, 상담 신청 내역, 결제 내역)
// Figma 에 기간을 고르는 달력이 없어서 디자인 시스템 Calendar(Kind=Month, 체크인 달력)의 달 이름 줄, 요일 줄, 날짜 칸 모양으로 만들었다 (대표-4, 사용자 지시 12-10)
// 시작일과 종료일을 차례로 누르면 그 기간을 넘기고 닫는다. 종료일을 시작일보다 앞 날짜로 누르면 두 날짜를 바꿔 넘긴다
//   시작일을 누른 뒤에는 마우스를 올리거나 초점을 옮긴 날짜까지 기간을 미리 칠한다. 고르기 전에는 지금 기간을 칠해 둔다 (전체 기간이면 칠하지 않는다)
// 오늘 뒤 날짜는 고를 수 없고 다음 달 버튼은 이번 달에서 막는다 (KPI, 상담 신청일, 결제 시각 모두 지난 기록이다)

// 날짜 칸 줄. 7칸이 달력 폭을 나눈다
const gridClassName = 'grid grid-cols-7';

// 요일 이름과 날짜 글자 색. 일요일(첫 칸), 토요일(마지막 칸)만 다르다 (체크인 달력과 같다)
const sundayClassName = 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]';
const saturdayClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const getDayColorClassName = (columnIndex) => {
    if (columnIndex === 0) return sundayClassName;
    if (columnIndex === 6) return saturdayClassName;
    return primaryTextClassName;
};

const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토'];

// 기간을 칠하는 띠. 시작일, 종료일 칸은 원 가운데부터 반만 칠한다
const rangeBandClassName = 'absolute inset-y-[3px] bg-[var(--prot-color-brand-primary-alpha-10)] dark:bg-[var(--prot-dark-brand-tint)]';

// 날짜 원. 시작일, 종료일은 붉게 채우고(체크인 달력의 오늘과 같은 색), 오늘은 붉은 테두리만 둔다
const dayCircleClassName = 'relative flex size-[34px] items-center justify-center rounded-[var(--prot-shared-cornerradius-999,999px)] border font-medium';
const edgeDayClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const todayClassName = 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';

// 두 날짜('YYYY-MM-DD')를 앞 날짜부터 놓은 기간. 같은 모양의 글자라 글자 비교가 날짜 비교와 같다
const getOrderedRange = (firstDate, secondDate) => (firstDate <= secondDate
    ? {started_at: firstDate, ended_at: secondDate}
    : {started_at: secondDate, ended_at: firstDate});

// 날짜 칸의 띠 자리. 칠할 기간이 없거나(전체 기간) 기간 밖이거나 하루짜리 기간이면 null
const getBandPositionClassName = (date, range) => {
    if (range === null || range.started_at === range.ended_at) return null;
    if (date < range.started_at || date > range.ended_at) return null;
    if (date === range.started_at) return 'right-0 left-1/2';
    if (date === range.ended_at) return 'right-1/2 left-0';

    return 'inset-x-0';
};

// id: 기간 버튼의 aria-controls 가 가리키는 id, appliedRange: 지금 기간 {started_at, ended_at}. 전체 기간이면 null
// today: 한국 날짜 오늘 'YYYY-MM-DD', onApply: 고른 기간 {started_at, ended_at} 을 받는다, className: 펼치는 자리
export default function PeriodCalendar({id, appliedRange, today, onApply, className = ''}) {
    const panelRef = useRef(null);
    const thisMonth = today.slice(0, 7);
    // 지금 기간의 종료일이 든 달로 연다. 전체 기간이면 이번 달이다
    const [month, setMonth] = useState(appliedRange === null ? thisMonth : appliedRange.ended_at.slice(0, 7));
    const [pickedStartedAt, setPickedStartedAt] = useState(null);
    const [hoveredDate, setHoveredDate] = useState(null);

    // 펼치면 달력으로 초점을 옮겨 Tab 으로 날짜를 고를 수 있게 한다. 닫으면 PeriodPicker 가 초점을 버튼으로 돌린다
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

            {/* 시작일을 고르기 전과 뒤의 안내. 고르는 동안 지켜야 하는 순서라 툴팁이 아니라 달력 아래에 둔다 */}
            <p aria-live="polite" className={`mt-[8px] text-center font-normal ${captionClassName} ${secondaryTextClassName}`}>
                {pickedStartedAt === null ? '시작일과 종료일을 차례로 선택해주세요.' : '종료일을 선택해주세요.'}
            </p>
        </div>
    );
}

// 이전 달, 다음 달 버튼. 회원앱 체크인 달력과 같은 화살표를 쓴다
function MonthMoveButton({label, onClick, disabled = false, iconClassName = ''}) {
    return (
        <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="relative block size-[22px] flex-none cursor-pointer touch-target disabled:cursor-default disabled:opacity-30">
            <ThemeImg className={iconClassName} src="/images/app-common/icon_chevron_left.svg" darkSrc="/images/app-common/icon_chevron_left_dark.svg" width={22} height={22} alt=""/>
        </button>
    );
}
