'use client';

import {Suspense, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BeaconCheckInHelp from "@/components/user/BeaconCheckInHelp";
import CheckInDetailModal from "@/components/user/CheckInDetailModal";
import CheckInRewardTab from "@/components/user/CheckInRewardTab";
import GrowthShortcutCard from "@/components/user/GrowthShortcutCard";
import QrCheckIn from "@/components/user/QrCheckIn";
import UserEmptyState from "@/components/user/UserEmptyState";
import {RewardTabButton, rewardAccentTextClassName, rewardCardClassName, rewardPrimaryTextClassName, rewardSecondaryTextClassName} from "@/components/user/RewardScreenParts";
import useAppPlatform from "@/hooks/useAppPlatform";
import useAuth from "@/hooks/useAuth";
import useCheckInRewardQuery from "@/hooks/useCheckInRewardQuery";
import useQueryForm from "@/hooks/useQueryForm";
import useSwipe from "@/hooks/useSwipe";
import checkInsApi from "@/lib/api/checkInsApi";
import {getCenterBeacon} from "@/lib/util/beacon";
import Regex from "@/lib/util/regex";
import {
    addMonths,
    formatCheckInTimeRange,
    formatDate,
    formatMonthDayOrFullDate,
    formatMonthDayWeekday,
    formatHourMinutes,
    formatRewardAmounts,
    formatTime,
    formatYearMonth,
    getCalendarDays,
    getMonthDayWeekday,
    getYearMonth,
    isToday,
} from "@/lib/util/utils";
import {FormatWorkoutType} from "@/enums/types";

const CALENDAR_PER_PAGE = 31;

const recentParams = {per_page: 4};

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const titleClassName = 'font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const calendarSectionClassName = `mx-[20px] mt-[15.25px] pb-[3.5px] ${cardClassName}`;

const monthRowClassName = 'flex items-start justify-between pt-[16px] pr-[16px] pl-[17px]';
const monthMoveClassName = 'relative mt-[3px] block size-[22px] flex-none touch-target';

const weekdayRowClassName = 'mt-[17px] grid grid-cols-7 px-[16.5px]';
const dayGridClassName = 'mt-[1.5px] grid grid-cols-7 px-[16.5px]';
const dayCellClassName = 'flex h-[39px] items-center justify-center';
const selectedDayClassName = 'ring-2 ring-[var(--prot-color-text-primary)] dark:ring-[var(--prot-dark-text-primary)]';

const sundayClassName = 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]';
const saturdayClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const weekdayClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const getDayColorClassName = (columnIndex) => {
    if (columnIndex === 0) return sundayClassName;
    if (columnIndex === 6) return saturdayClassName;
    return weekdayClassName;
};

const weekdayLabels = [
    {label: '일', className: 'left-[0.5px] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]'},
    {label: '월', className: `-left-[0.5px] ${weekdayClassName}`},
    {label: '화', className: `-left-[1.5px] ${weekdayClassName}`},
    {label: '수', className: `-left-[1.5px] ${weekdayClassName}`},
    {label: '목', className: `-left-[0.5px] ${weekdayClassName}`},
    {label: '금', className: `left-[0.5px] ${weekdayClassName}`},
    {label: '토', className: 'left-[0.5px] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'},
];

const recentCardClassName = `mx-[20px] mt-[12px] overflow-hidden rounded-[20px] ${rewardCardClassName}`;

const recentRowClassName = 'border-t border-[#ebe5e0] first:border-t-0 dark:border-[var(--prot-dark-border-default)]';
const recentRowBodyClassName = 'flex w-full min-h-[64px] flex-col justify-center gap-[6px] px-[16px] py-[12px] text-left';

const workoutTypeChipClassName = 'flex-none rounded-[5px] bg-[#f5f5f5] px-[6px] py-[2px] font-bold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-color-supporting-333333)] dark:text-[color:var(--prot-dark-text-primary)]';

const durationChipClassName = 'flex-none rounded-[5px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[7px] py-[2px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]';

const getDurationLabel = (checkIn) => {
    const seconds = checkIn.workout_seconds ?? 0;

    if (seconds >= 3600) return formatHourMinutes(Math.floor(seconds / 60));
    if (seconds >= 60) return seconds % 60 === 0 ? formatHourMinutes(seconds / 60) : `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
    if (checkIn.duration_minutes !== null) return formatHourMinutes(checkIn.duration_minutes);

    return null;
};

const getCheckInTimeLabel = (checkIn) => (checkIn.checked_out_at !== null && checkIn.is_auto_checked_out !== 1
    ? formatCheckInTimeRange(checkIn)
    : `${formatTime(checkIn.checked_in_at)} 입장`);

function ChevronLeftIcon({className}) {
    return <ThemeImg className={className} src="/images/app-common/icon_chevron_left.svg" darkSrc="/images/app-common/icon_chevron_left_dark.svg" width={22} height={22} alt=""/>;
}

function WeekdayRow() {
    return (
        <div className={weekdayRowClassName}>
            {weekdayLabels.map(weekday => (
                <span key={weekday.label} className={`relative text-center font-medium ${bodySmallClassName} ${weekday.className}`}>{weekday.label}</span>
            ))}
        </div>
    );
}

export default function CheckInBoard({month, checkInCode}) {
    const initialMonth = getValidMonth(month);
    // 달력에서 누른 날. 같은 날을 다시 누르거나 달을 넘기면 null (최근 출석으로 돌아간다)
    const [selectedDate, setSelectedDate] = useState(null);
    const toggleDate = (date) => setSelectedDate(current => (current === date ? null : date));

    return (
        <main className="pb-[calc(80px+env(safe-area-inset-bottom))]">
            <Suspense fallback={<CalendarCard month={initialMonth} attendedDates={[]} isBusy/>}>
                <CheckInCalendar selectedDate={selectedDate} onSelect={toggleDate}/>
            </Suspense>
            <GrowthShortcutCard variant="checkIn" className="mx-[20px] mt-[12px]"/>
            <CheckInRecords selectedDate={selectedDate} onClearDate={() => setSelectedDate(null)}/>
            <CheckInActions checkInCode={checkInCode}/>
        </main>
    );
}

// 리워드와 출석 기록 탭 (Figma 471:1902). 첫 출석 전이거나 리워드를 받지 못하면 탭 없이 출석 기록만 둔다. 달력에서 날짜를 누르면 출석 기록이다
function CheckInRecords({selectedDate, onClearDate}) {
    const [tab, setTab] = useState('reward');
    const recent = useRecentCheckInsQuery();
    const reward = useCheckInRewardQuery({skipErrorPage: true, skipAlert: true});
    const hasTabs = reward.data !== undefined && recent.data?.data.length > 0;
    const selectedTab = !hasTabs || selectedDate !== null ? 'records' : tab;
    const records = selectedDate === null ? <RecentCheckIns/> : <DateCheckIns date={selectedDate}/>;

    if (!hasTabs) return records;

    const selectTab = (next) => {
        setTab(next);
        onClearDate();
    };

    return (
        <>
            <div role="tablist" aria-label="체크인 정보" className="mt-[20px] flex items-start gap-[20px] px-[22px]">
                <RewardTabButton label="리워드" isSelected={selectedTab === 'reward'} onSelect={() => selectTab('reward')}/>
                <RewardTabButton label="출석 기록" isSelected={selectedTab === 'records'} onSelect={() => selectTab('records')}/>
            </div>
            {selectedTab === 'reward' ? <CheckInRewardTab reward={reward.data}/> : records}
        </>
    );
}

function CheckInActions({checkInCode}) {
    const {user: me} = useAuth();
    const platform = useAppPlatform();
    const isApp = platform === 'ios' || platform === 'android';
    const hasCenterBeacon = getCenterBeacon(me.center) !== null;
    const isBeaconApp = isApp && hasCenterBeacon;
    const {data, isError} = useRecentCheckInsQuery();
    let isCheckInShown = false;
    if (data !== undefined) {
        isCheckInShown = !data.data.some(checkIn => isToday(checkIn.checked_in_on));
    } else if (isError) {
        isCheckInShown = true;
    }

    return (
        <>
            <QrCheckIn checkInCode={checkInCode} isShown={isCheckInShown && platform !== null && !hasCenterBeacon} isApp={isApp}/>
            {isBeaconApp && <BeaconCheckInHelp platform={platform} isShown={isCheckInShown}/>}
        </>
    );
}

const getValidMonth = (month) => (typeof month === 'string' && Regex.YEAR_MONTH.test(month) ? month : getYearMonth(new Date()));

function CheckInCalendar({selectedDate, onSelect}) {
    const {form, setForm} = useQueryForm({month: getYearMonth(new Date()), per_page: CALENDAR_PER_PAGE});
    const month = getValidMonth(form.month);
    const params = {...form, month};

    const {data, isLoading, isError, isPlaceholderData} = useQuery({
        queryKey: ['check-ins', params],
        queryFn: () => checkInsApi.index(params).then(res => res.data),
    });

    if (isError) return null;

    const moveMonth = (offset) => {
        onSelect(null);
        setForm(prev => ({...prev, month: addMonths(getValidMonth(prev.month), offset)}));
    };

    const isAttendanceLoading = isLoading || isPlaceholderData;
    const attendedDates = isAttendanceLoading ? [] : data.data.map(checkIn => checkIn.checked_in_on);

    return <CalendarCard month={month} attendedDates={attendedDates} isBusy={isAttendanceLoading} onMove={moveMonth} selectedDate={selectedDate} onSelect={onSelect}/>;
}

function MonthMoveButton({label, offset, onMove, iconClassName}) {
    if (!onMove) {
        return (
            <span aria-hidden="true" className={monthMoveClassName}>
                <ChevronLeftIcon className={iconClassName}/>
            </span>
        );
    }

    return (
        <button type="button" aria-label={label} onClick={() => onMove(offset)} className={`${monthMoveClassName} cursor-pointer`}>
            <ChevronLeftIcon className={iconClassName}/>
        </button>
    );
}

function CalendarCard({month, attendedDates, isBusy, onMove, selectedDate, onSelect}) {
    const today = formatDate(new Date());
    // 좌우로 밀어도 달을 넘긴다
    const swipeHandlers = useSwipe(() => onMove?.(-1), () => onMove?.(1));

    return (
        <section aria-busy={isBusy} className={calendarSectionClassName} {...swipeHandlers}>
            <div className={monthRowClassName}>
                <MonthMoveButton label="이전 달" offset={-1} onMove={onMove}/>
                <h2 className={`relative left-[2px] ${titleClassName}`}>{formatYearMonth(month)}</h2>
                <MonthMoveButton label="다음 달" offset={1} onMove={onMove} iconClassName="rotate-180 -scale-y-100"/>
            </div>

            <WeekdayRow/>

            <div className={dayGridClassName}>
                {getCalendarDays(month).map((calendarDay, index) => {
                    if (calendarDay === null) return <span key={`empty-${index}`} className="h-[39px]"/>;

                    const isAttended = attendedDates.includes(calendarDay.date);
                    const isSelected = calendarDay.date === selectedDate;
                    let mark = <span className={`font-medium ${bodySmallClassName} ${getDayColorClassName(index % 7)}`}>{calendarDay.day}</span>;

                    if (isAttended) {
                        mark = <AttendanceStamp day={calendarDay.day}/>;
                    } else if (calendarDay.date === today) {
                        mark = <span className={`flex size-[36px] items-center justify-center rounded-[var(--prot-shared-cornerradius-999,999px)] bg-[var(--prot-color-brand-primary)] text-center font-medium text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${bodySmallClassName}`}>{calendarDay.day}</span>;
                    }

                    return (
                        <button key={calendarDay.date} type="button" aria-label={`${formatMonthDayWeekday(calendarDay.date)}${isAttended ? ' 출석' : ''}`} aria-pressed={isSelected} disabled={!onSelect || calendarDay.date > today} onClick={() => onSelect(calendarDay.date)} className={`${dayCellClassName} cursor-pointer disabled:cursor-default`}>
                            <span className={`flex size-[36px] items-center justify-center rounded-full ${isSelected ? selectedDayClassName : ''}`}>{mark}</span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

function AttendanceStamp({day}) {
    return (
        <span className="relative flex size-[32.668px] items-center justify-center overflow-hidden rounded-[var(--prot-shared-cornerradius-99,99px)] bg-[var(--prot-color-brand-primary)]">
            <Img className="absolute top-[9px] left-[0.6px] h-[23px] w-[28.029px] max-w-none" src="/images/user-check-in/stamp_mark.svg" alt=""/>
            <Img className="absolute top-[4px] left-[calc(50%-0.33px)] h-[4px] w-[8px] max-w-none -translate-x-1/2" src="/images/user-check-in/stamp_crown.svg" alt=""/>
            <span className="relative top-[0.17px] -left-[0.33px] text-center font-bold tracking-[-0.2px] text-[12.5px] leading-[15px] text-[color:var(--prot-color-brand-primary)]">{day}</span>
        </span>
    );
}

function useRecentCheckInsQuery() {
    return useQuery({
        queryKey: ['check-ins', recentParams],
        queryFn: () => checkInsApi.index(recentParams, {skipAlert: true}).then(res => res.data),
    });
}

function RecentCheckIns() {
    const {data, isLoading, isError} = useRecentCheckInsQuery();

    if (isError) return null;

    // 첫 출석 전 (1837:41933)
    if (!isLoading && data.data.length === 0) {
        return <UserEmptyState className="mt-[24px]" title="아직 출석 기록이 없어요" description={'센터에 도착하면 운동을 시작해 보세요.\n출석일과 운동 시간이 여기에 쌓여요.'} actionLabel="운동 시작" href="/home"/>;
    }

    return <CheckInList title="최근 출석" checkIns={data?.data} isLoading={isLoading} skeletonCount={recentParams.per_page}/>;
}

// 달력에서 누른 날의 출석. 그 달 출석(하루 한 건이라 한 쪽에 다 온다)에서 고른다
function DateCheckIns({date}) {
    const params = {month: date.slice(0, 7), per_page: CALENDAR_PER_PAGE};
    const {data, isLoading, isError} = useQuery({
        queryKey: ['check-ins', params],
        queryFn: () => checkInsApi.index(params, {skipAlert: true}).then(res => res.data),
    });

    if (isError) return null;

    return <CheckInList title={`${formatMonthDayOrFullDate(date)} 출석`} checkIns={data?.data.filter(checkIn => checkIn.checked_in_on === date)} isLoading={isLoading} emptyText="이 날은 출석 기록이 없어요" skeletonCount={1}/>;
}

function CheckInList({title, checkIns, isLoading, emptyText, skeletonCount}) {
    let content = <RecentCheckInListSkeleton count={skeletonCount}/>;

    if (!isLoading) {
        content = checkIns.length === 0
            ? <EmptyNotice className="p-[16px]">{emptyText}</EmptyNotice>
            : <ul>{checkIns.map(checkIn => <CheckInRow key={checkIn.id} checkIn={checkIn}/>)}</ul>;
    }

    return (
        <section aria-busy={isLoading} className="mt-[24px]">
            <h2 className={`px-[20px] font-bold text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>{title}</h2>
            <div className={recentCardClassName}>{content}</div>
        </section>
    );
}

function CheckInRow({checkIn}) {
    const [isOpen, setIsOpen] = useState(false);
    const {weekday} = getMonthDayWeekday(checkIn.checked_in_on);
    const isCheckedInToday = isToday(checkIn.checked_in_on);
    const durationLabel = getDurationLabel(checkIn);
    // 운동 목록을 주지 않는 서버에서는 누를 수 없는 줄이다
    const hasWorkouts = checkIn.workouts?.length > 0;
    const amounts = formatRewardAmounts(checkIn.reward_point, checkIn.reward_xp, ' · ');
    const Body = hasWorkouts ? 'button' : 'div';

    return (
        <li className={recentRowClassName}>
            <Body {...(hasWorkouts ? {type: 'button', onClick: () => setIsOpen(true), 'aria-haspopup': 'dialog'} : {})} className={`${recentRowBodyClassName} ${hasWorkouts ? 'cursor-pointer' : ''}`}>
                <span className="flex w-full items-center gap-[8px]">
                    <span className={`flex flex-none flex-col gap-[var(--prot-shared-itemspacing-2,2px)] whitespace-nowrap ${bodySmallClassName}`}>
                        <span className={`font-semibold ${isCheckedInToday ? 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]' : rewardPrimaryTextClassName}`}>{`${formatMonthDayOrFullDate(checkIn.checked_in_on)} ${weekday}${isCheckedInToday ? ' · 오늘' : ''}`}</span>
                        <span className={`font-normal ${rewardSecondaryTextClassName}`}>{getCheckInTimeLabel(checkIn)}</span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-[4px]">
                        {checkIn.workout_types.map(type => <span key={type} className={workoutTypeChipClassName}>{FormatWorkoutType[type]}</span>)}
                        {durationLabel !== null && <span className={durationChipClassName}>{durationLabel}</span>}
                    </span>
                </span>
                {amounts !== null && (
                    <span className="flex w-full items-center justify-between gap-[8px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]">
                        <span className={rewardSecondaryTextClassName}>{`✓ 출석 인증${checkIn.bonus_weeks ? ` · ${checkIn.bonus_weeks}주 보너스` : ''}`}</span>
                        <span className={`flex-none font-bold ${rewardAccentTextClassName}`}>{amounts}</span>
                    </span>
                )}
            </Body>
            {isOpen && <CheckInDetailModal checkIn={checkIn} timeLabel={getCheckInTimeLabel(checkIn)} durationLabel={durationLabel} onClose={() => setIsOpen(false)}/>}
        </li>
    );
}

function RecentCheckInListSkeleton({count}) {
    return (
        <ul>
            {Array.from({length: count}, (_, index) => (
                <li key={index} className={recentRowClassName}>
                    <span className="flex flex-1 flex-col gap-[6px]">
                        <Skeleton as="span" className="h-[14px] w-[84px] rounded-[4px]"/>
                        <Skeleton as="span" className="h-[13px] w-[76px] rounded-[4px]"/>
                    </span>
                    <Skeleton className="h-[18px] w-[92px] flex-none rounded-[5px]"/>
                </li>
            ))}
        </ul>
    );
}
