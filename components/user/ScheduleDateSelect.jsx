'use client';

import useDragScroll from "@/hooks/useDragScroll";
import Skeleton from "@/components/app/Skeleton";
import {formatMonthDayWeekday, getMonthDayWeekday} from "@/lib/util/utils";

// 날짜 선택 제목과 날짜 칸 줄. 예약(일정)_회원(1:8162)과 상담신청_회원(1:6850)이 같은 Figma 칸을 쓴다
// 칸 값은 'Y-m-d' 날짜 글자다 (상담 available-times, 예약 slots 응답의 date). 요일, 날짜 숫자, 읽어 주는 글자(5월 14일 (수))는 그 날짜로 만든다
// isClosed: 신청할 수 있는 시간이 없는 날(Figma 회색 바탕과 마감 글자), isPast: 지난 날(Figma 흐리게 35%). 둘 다 고를 수 없다
// 두 API 모두 오늘부터 내려와 연동한 화면은 isPast 를 쓰지 않는다 (05, 07 프론트 연동 때 바꿀 것)

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 날짜 수는 API 값이라 넘치면 옆으로 스크롤한다. 마감 글자가 칸 아래로 5.67px 나와 있어서 스크롤 영역 아래를 그만큼 넓힌다
const dateRowClassName = 'mt-[12px] -mb-[5.67px] flex gap-[10px] overflow-x-auto pb-[5.67px] scrollbar-hidden';

// 날짜 칸. Figma 골라진 칸은 테두리가 없고 글자가 0.67px 위에 있지만, 고를 때 글자가 움직이지 않게 다른 칸(6개)과 같은 자리에 두고 투명 테두리를 준다
const dateClassName = 'relative flex h-[68px] w-[40px] flex-none flex-col items-center rounded-[10px] border pt-[6.67px] text-center whitespace-nowrap';

const selectedDateClassName = 'cursor-pointer border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const otherDateClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const closedDateClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-f6f6f6)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const selectedDateTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]';

// Figma 날짜 칸 7개 (00 공통 규칙 날짜 칸)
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

// dates: 날짜 칸 [{date: 'Y-m-d', isClosed, isPast}], selectedDate: 고른 날짜 (고르기 전 null), onSelect: 날을 눌렀을 때 그 날짜('Y-m-d')를 넘긴다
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

// 날짜 칸을 받기 전 자리. 제목은 그대로 두고 칸 7개를 같은 크기, 모서리의 상자로 그린다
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
