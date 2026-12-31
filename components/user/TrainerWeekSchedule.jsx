'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import useSwipe from "@/hooks/useSwipe";
import trainersApi from "@/lib/api/trainersApi";
import {BOOKING_DAYS, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {addDays, formatDate, formatTime, getMinutesOfDay, getMonthDayWeekday, getWeekStartDate, isNotFoundError} from "@/lib/util/utils";

// 회원앱 트레이너 시간표의 주간 격자. Figma 시간표보기_회원(1:7437), 다크(31:24636) 기준
// GET /api/trainers/{trainer}/availabilities 로 이번 주(월 ~ 일)의 예약 가능 칸(availabilities)과 마감 칸(closed)을 그린다 (07 화면별 API 27)
//   화살표나 좌우로 밀어 주를 넘긴다. 예약은 오늘부터 BOOKING_DAYS 일이라 그 뒤의 가능 칸은 그리지 않고, 마지막 예약 가능 날짜가 든 주까지만 넘긴다
//   요일 머리 날짜는 started_on 부터 7일, 강조 열은 오늘이다
//   칸 세로 자리와 높이는 시작, 끝 시각으로 계산한다 (07 프론트 연동 때 바꿀 것)
// 마감 칸은 그 트레이너의 예정 수업과 대기 신청이다. 이어진 마감 칸(10:00 - 11:00, 11:00 - 12:00)은 Figma 화요일처럼 한 칸으로 합쳐 그린다
// 예약 가능 칸이 마감으로 다 찬 날(Figma 화요일)은 예약 가능 칸을 그리지 않고 마감 칸을 예약 가능 칸처럼 붉은 점선 테두리로 그린다
// 예약 가능 시간은 다른 회원의 신청, 트레이너의 수락과 반려로 바로 바뀌어 staleTime 0 으로 둔다 (07 화면별 API)
// 서버가 막은 경우(403)는 문구를 알림으로 띄운다. 이 헬스장에서 예약할 수 없는 트레이너입니다는 axiosInstance 가 띄우고, 선택한 헬스장이 없습니다는 CenterGuard 가 내 정보를 다시 받은 뒤 띄운다 (헬스장 이용이 끝났으면 알림 없이 센터 선택으로 보낸다)
// 탈퇴한 트레이너(soft delete, 404)는 다시시도 화면으로 보내지 않고 시간표 자리에 '탈퇴한 트레이너예요' 를 그린다
//   가능시간 변경 푸시는 트레이너가 탈퇴하기 전에 보냈으면 이 화면을 연다 (그 알림 카드는 주소가 없어 누를 수 없다). Figma 에 없는 화면이라 안내 한 줄로 그렸다 (퍼블리싱 결정.md)
// 범례는 시간표를 받는 동안과 그린 뒤에만 둔다. 탈퇴한 트레이너와 서버가 막은 경우에는 설명할 칸이 없어 그리지 않는다

// 요일 열. columnClassName 은 시간표 위에 겹쳐 그리는 칸(마감, 예약 가능)이 놓일 열이다
const weekdayColumns = [
    {label: '월', columnClassName: 'col-start-2'},
    {label: '화', columnClassName: 'col-start-3'},
    {label: '수', columnClassName: 'col-start-4'},
    {label: '목', columnClassName: 'col-start-5'},
    {label: '금', columnClassName: 'col-start-6'},
    {label: '토', columnClassName: 'col-start-7'},
    {label: '일', columnClassName: 'col-start-8'},
];

// 트레이너 시간표와 같이 6시 줄부터 24시 줄까지 그린다. Figma 는 7시 줄부터지만 6시대 가능시간이 잘리지 않게 한 줄 더한다 (확정된 것 연동-28 일부, 사용자 지시 11-30)
const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

// 시간 한 줄 높이(px)와 첫 줄 시각. 겹쳐 그리는 칸의 세로 자리는 시간 칸 맨 위(6시) 기준이다
const HOUR_ROW_HEIGHT = 26;
const FIRST_HOUR_MINUTES = hours[0] * 60;

// Figma 예약 가능 칸 자리. 시간표를 받기 전 같은 자리에 회색 상자를 그린다 (dayIndex 0 은 월요일)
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

// 칸의 세로 자리와 높이. 시간표가 6시 줄부터라 6시 전에 시작하는 칸은 6시부터 그린다
const getCellStyle = (cell) => {
    const startMinutes = Math.max(getMinutesOfDay(cell.start_time), FIRST_HOUR_MINUTES);
    const endMinutes = getMinutesOfDay(cell.end_time);

    return {
        marginTop: `${(startMinutes - FIRST_HOUR_MINUTES) / 60 * HOUR_ROW_HEIGHT}px`,
        height: `${(endMinutes - startMinutes) / 60 * HOUR_ROW_HEIGHT}px`,
    };
};

// 6시 줄 위에서 끝나는 칸은 그릴 자리가 없다
const isVisibleCell = (cell) => getMinutesOfDay(cell.end_time) > FIRST_HOUR_MINUTES;

// 칸이 다 지났는지. 지난 요일이거나, 오늘이고 끝 시각이 지났다 (날짜는 'YYYY-MM-DD' 라 글자로 견준다)
// today: 오늘 'YYYY-MM-DD', nowTime: 지금 'HH:MM'
const isPassedCell = (cell, today, nowTime) => cell.date < today || (cell.date === today && getMinutesOfDay(cell.end_time) <= getMinutesOfDay(nowTime));

// 가능 칸을 지난 부분(past)과 남은 부분(upcoming)으로 나눈다. 없는 쪽은 null 이다
// 오늘 지금 시각에 걸친 칸은 지금 시각에서 나눈다. 오늘 이미 지난 시간은 예약할 수 없어 지난 요일의 가능 칸처럼 회색으로 그리기 위해서다
const splitAtNow = (availability, today, nowTime) => {
    if (isPassedCell(availability, today, nowTime)) return {past: availability, upcoming: null};
    if (availability.date > today || getMinutesOfDay(availability.start_time) >= getMinutesOfDay(nowTime)) return {past: null, upcoming: availability};

    return {past: {...availability, end_time: nowTime}, upcoming: {...availability, start_time: nowTime}};
};

// 같은 날 이어지거나 겹치는 마감 칸을 하나로 합친다. 응답은 시작 시각 순이다
const mergeClosedCells = (closedCells) => closedCells.reduce((mergedCells, cell) => {
    const lastCell = mergedCells.at(-1);

    if (lastCell && lastCell.date === cell.date && cell.start_time <= lastCell.end_time) {
        return [...mergedCells.slice(0, -1), {...lastCell, end_time: cell.end_time > lastCell.end_time ? cell.end_time : lastCell.end_time}];
    }

    return [...mergedCells, cell];
}, []);

// 예약 가능 칸이 합친 마감 칸 하나에 다 덮이는지 (시각은 'HH:MM' 글자라 글자끼리 비교한다)
const isFullyClosed = (availability, mergedClosedCells) => mergedClosedCells.some(closed => closed.date === availability.date && closed.start_time <= availability.start_time && closed.end_time >= availability.end_time);

// 두 칸이 같은 날 시간이 겹치는지
const isOverlapping = (cell, otherCell) => cell.date === otherCell.date && cell.start_time < otherCell.end_time && otherCell.start_time < cell.end_time;

// 시간 열 30px 와 요일 7열. 머리 줄, 시간 줄, 겹쳐 그리는 칸이 같은 열을 쓴다
const gridColumnsClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

const lineClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const boardClassName = 'relative mx-[20px] mt-[17px] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

// 요일 머리 줄. Figma 는 줄을 46px 로 그리고 요일 칸(56px)을 줄 아래로 10px 내려 그려서 날짜 숫자가 줄 아래 선에 닿아보였다. 줄을 요일 칸 높이(56px)에 아래 선(0.571px)을 더한 높이로 둔다 (사용자 지시 12-01)
const headerRowClassName = `${gridColumnsClassName} h-[56.571px] border-b-[0.571px] ${lineClassName}`;

const headerCellClassName = 'flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] self-start pt-[var(--prot-shared-paddingtop-8,8px)] pb-[var(--prot-shared-paddingbottom-8,8px)] whitespace-nowrap';

const highlightedHeaderCellClassName = 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';

const weekdayTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const highlightedTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const dateTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 마감, 예약 가능 칸을 겹쳐 그리는 판. Figma 는 칸을 정수 px 자리(폭 45~46px)에 그렸다. 화면 폭에 맞춰 늘어나도록 요일 열 폭 그대로 둔다 (1px 안쪽 차이)
const overlayClassName = `pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`;

// 마감 칸. 예약 가능 시간이 다 마감된 칸(Figma 화요일)은 예약 가능 칸처럼 붉은 점선 테두리다. 지난 요일이거나 오늘 이미 끝난 칸이면 예약할 수 없어 점선을 쓰지 않는다
// 회색 칸 모양은 마감 칸과 지난 요일의 가능 칸이 같이 쓴다
const grayCellClassName = 'rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-supporting-f6f6f6)] dark:bg-[var(--prot-dark-background-secondary)]';
const solidBorderClassName = 'border-solid border-[var(--prot-color-supporting-e9e9e9)] dark:border-[var(--prot-dark-border-default)]';
const dashedBorderClassName = 'border-dashed border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';

// 예약 가능 칸 자리. 칸 모양은 지금 이후(붉은 점선)와 지난 시간(마감 칸과 같은 회색)이 다르다
const availabilityCellBaseClassName = 'relative row-start-1 self-start border';
const upcomingAvailabilityClassName = 'rounded-[var(--prot-shared-cornerradius-6,6px)] border-dashed border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-4)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';
// 오늘보다 지난 요일의 가능 칸은 Figma 에 없어(11-21 확인, 시간표보기_회원 1:7437) 예약할 수 없는 칸이라 마감 칸과 같은 회색 칸에 '마감' 글자 없이 그린다. 이대로 정했다 (사용자 지시 11-25, 12-01, 확정된 것 연동-28 일부)
// 오늘 이미 지난 시간의 가능 칸(지금 시각에 걸친 칸은 지난 부분)도 같은 회색 칸이다 (사용자 지시 12-07)
const pastAvailabilityClassName = `${grayCellClassName} ${solidBorderClassName}`;

// trainerId: 주소의 트레이너 id
export default function TrainerWeekSchedule({trainerId}) {
    // 보고 있는 주의 월요일 (null 은 이번 주). 몇 주 뒤인지로 기억하면 켜 둔 채 월요일이 지날 때 보던 주가 한 주 밀린다
    const [selectedMonday, setSelectedMonday] = useState(null);
    const today = formatDate(new Date());
    const lastBookableDate = addDays(today, BOOKING_DAYS - 1);
    const thisMonday = getWeekStartDate(today);
    // 보던 주가 지나갔으면 이번 주
    const monday = selectedMonday && selectedMonday > thisMonday ? selectedMonday : thisMonday;
    const canGoPrevious = monday > thisMonday;
    const canGoNext = addDays(monday, 7) <= lastBookableDate;
    const showPreviousWeek = () => {
        if (canGoPrevious) setSelectedMonday(addDays(monday, -7));
    };
    const showNextWeek = () => {
        if (canGoNext) setSelectedMonday(addDays(monday, 7));
    };
    const swipeHandlers = useSwipe(showPreviousWeek, showNextWeek);
    const {data: schedule, isLoading, isPlaceholderData, isError, error, refetch} = useQuery({
        queryKey: ['availabilities', Number(trainerId), monday],
        queryFn: () => trainersApi.availabilities(trainerId, {date: monday}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
    });

    const weekNavigation = (
        <WeekNavigation monday={monday} canGoPrevious={canGoPrevious} canGoNext={canGoNext} onToday={() => setSelectedMonday(null)} onPrevious={showPreviousWeek} onNext={showNextWeek}/>
    );

    // 다른 주를 받는 동안 이전 주 표를 새 주 제목 아래에 두지 않는다
    if (isLoading || isPlaceholderData) {
        return (
            <>
                {weekNavigation}
                <TrainerWeekScheduleSkeleton/>
                <ScheduleLegend/>
            </>
        );
    }

    if (isError && isNotFoundError(error)) return <EmptyNotice className="mx-[20px] mt-[24px]">탈퇴한 트레이너예요</EmptyNotice>;

    // 주 이동 줄은 남겨 다른 주로 돌아갈 수 있게 한다
    if (isError) {
        return (
            <>
                {weekNavigation}
                <EmptyNotice className="mx-[20px] mt-[24px] text-center">시간표를 불러오지 못했어요</EmptyNotice>
                <button type="button" onClick={() => refetch()} className={`mx-auto mt-[4px] block h-[44px] cursor-pointer font-extrabold ${bodySmallClassName} ${highlightedTextClassName}`}>다시 시도</button>
            </>
        );
    }

    const weekDates = weekdayColumns.map((_, index) => addDays(schedule.started_on, index));
    const nowTime = formatTime(new Date());
    const getColumnClassName = (date) => weekdayColumns[weekDates.indexOf(date)].columnClassName;

    // 아직 열리지 않은 날의 마감 칸은 그리지 않는다. '접수 전' 안내를 가린다
    const closedCells = mergeClosedCells(schedule.closed).filter(cell => cell.date <= lastBookableDate && isVisibleCell(cell));
    const availabilities = schedule.availabilities.filter(availability => availability.date <= lastBookableDate);
    const fullyClosedAvailabilities = availabilities.filter(availability => isFullyClosed(availability, closedCells));
    const openAvailabilities = availabilities.filter(availability => !fullyClosedAvailabilities.includes(availability) && isVisibleCell(availability));
    const splitAvailabilities = openAvailabilities.map(availability => splitAtNow(availability, today, nowTime));
    // 6시 전에 시작해 지금이 6시 전이면 지난 부분은 그릴 자리가 없다
    const pastAvailabilities = splitAvailabilities.map(parts => parts.past).filter(past => past !== null && isVisibleCell(past));
    const upcomingAvailabilities = splitAvailabilities.map(parts => parts.upcoming).filter(upcoming => upcoming !== null);

    return (
        <>
            {weekNavigation}
            <div className={boardClassName} {...swipeHandlers}>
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
                    {/* 예약이 아직 열리지 않은 날은 빈칸과 구분되게 '접수 전' 을 적는다 */}
                    {weekDates.filter(date => date > lastBookableDate).map(date => (
                        <span key={`unopened-${date}`} className={`row-start-1 mt-[8px] self-start text-center font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName} ${getColumnClassName(date)}`}>접수<br/>전</span>
                    ))}
                    {/* 지난 요일의 가능 칸은 바탕이 불투명한 회색이라, 그 안의 마감 칸이 가려지지 않게 마감 칸보다 먼저(아래에) 그린다 */}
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
                    {/* 예약 가능 칸은 마감 칸 위에 겹쳐 그린다. 다크 시안은 바탕이 불투명해서 그 안의 마감 칸이 가려지므로, 다크에서는 마감 칸을 위에 올린다 (퍼블리싱 결정.md) */}
                    {upcomingAvailabilities.map(cell => (
                        <div key={`available-${cell.date}-${cell.start_time}`} style={getCellStyle(cell)} className={`${availabilityCellBaseClassName} ${upcomingAvailabilityClassName} ${getColumnClassName(cell.date)}`}/>
                    ))}
                </div>
            </div>
            <ScheduleLegend/>
        </>
    );
}

// 주 이동 줄. Figma '트레이너 시간표 / 이번 주', '다음 주'
function WeekNavigation({monday, canGoPrevious, canGoNext, onToday, onPrevious, onNext}) {
    const start = getMonthDayWeekday(monday);
    const end = getMonthDayWeekday(addDays(monday, 6));
    const endText = start.month === end.month ? `${end.day}일` : `${end.month}월 ${end.day}일`;

    return (
        <div className="relative mx-[20px] mt-[16px] flex h-[44px] items-center justify-center">
            <button type="button" onClick={onToday} className={`absolute left-0 h-[44px] cursor-pointer font-extrabold ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]`}>오늘</button>
            <WeekMoveButton label="이전 주" disabled={!canGoPrevious} onClick={onPrevious}/>
            <span aria-live="polite" className={`w-[158px] text-center font-extrabold whitespace-nowrap ${bodySmallClassName} ${dateTextClassName}`}>{`${start.month}월 ${start.day}일 – ${endText}`}</span>
            <WeekMoveButton label="다음 주" disabled={!canGoNext} onClick={onNext} iconClassName="rotate-180 -scale-y-100"/>
        </div>
    );
}

function WeekMoveButton({label, disabled, onClick, iconClassName = ''}) {
    return (
        <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="flex size-[44px] flex-none cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-30">
            <ThemeImg className={iconClassName} src="/images/app-common/icon_chevron_left.svg" darkSrc="/images/app-common/icon_chevron_left_dark.svg" width={22} height={22} alt=""/>
        </button>
    );
}

// 시간표 아래 범례 (예약 가능 칸 모양)
function ScheduleLegend() {
    return (
        <div className="mt-[14px] flex flex-wrap pt-[1.97px] pr-[24.19px] pl-[23.81px]">
            <span className="flex h-[13px] items-center gap-[5px]">
                <span className="h-[10px] w-[14px] flex-none rounded-[3px] border border-dashed border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fff8f7)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-text-secondary)]"/>
                <span className={`font-normal whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>예약 가능</span>
            </span>
            <p className={`mt-[8px] w-full font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>접수 전 · 아직 예약이 열리지 않았어요.<br/>마감 · 예약이 마감됐어요.</p>
        </div>
    );
}

// 시간 줄. Figma 는 21시 줄 아래 선을 22시 줄 위 선으로 그렸다. 줄마다 아래 선을 두는 방식으로 통일했다 (0.57px 차이)
// highlightedIndex: 강조할 요일 열 (오늘. 없으면 -1)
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

// 시간표를 받기 전 자리. 요일 글자와 시간 줄은 고정이라 그대로 두고, 요일 머리 날짜와 Figma 예약 가능 칸 자리를 회색 상자로 그린다
// 강조 열(오늘)은 받은 날짜로 정해서 받기 전에는 그리지 않는다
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
