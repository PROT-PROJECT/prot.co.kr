'use client';

import {Suspense} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BeaconCheckInHelp from "@/components/user/BeaconCheckInHelp";
import GrowthShortcutCard from "@/components/user/GrowthShortcutCard";
import QrCheckIn from "@/components/user/QrCheckIn";
import {
    RewardTabButton,
    rewardAccentTextClassName,
    rewardAmountClassName,
    rewardCardClassName,
    rewardPrimaryTextClassName,
    rewardSecondaryTextClassName,
} from "@/components/user/RewardScreenParts";
import useAppPlatform from "@/hooks/useAppPlatform";
import useAuth from "@/hooks/useAuth";
import useCheckInRewardQuery from "@/hooks/useCheckInRewardQuery";
import usePointSummaryQuery from "@/hooks/usePointSummaryQuery";
import useQueryForm from "@/hooks/useQueryForm";
import checkInsApi from "@/lib/api/checkInsApi";
import {getCenterBeacon} from "@/lib/util/beacon";
import {CHECK_IN_REWARD_PATH, POINT_EXCHANGE_PATH, WEEKLY_GOAL_DAYS} from "@/lib/util/constants";
import Regex from "@/lib/util/regex";
import {
    addMonths,
    formatCheckInTimeRange,
    formatDate,
    formatMonthDayOrFullDate,
    formatPoint,
    formatRewardAmounts,
    formatStayDuration,
    formatTime,
    formatYearMonth,
    getCalendarDays,
    getMonthDayWeekday,
    getYearMonth,
    isToday,
} from "@/lib/util/utils";
import {FormatWorkoutType} from "@/enums/types";

const CALENDAR_PER_PAGE = 31;

const recentParams = {per_page: 3};

const HISTORY_TAB = 'history';

const checkInTabs = [
    {key: '', label: '리워드', className: 'w-[74px]'},
    {key: HISTORY_TAB, label: '출석 기록', className: ''},
];

const getValidTab = (tab) => (checkInTabs.some(checkInTab => checkInTab.key === tab) ? tab : '');

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const titleClassName = 'font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const calendarSectionClassName = `mx-[20px] mt-[15.25px] pb-[3.5px] ${cardClassName}`;

const monthRowClassName = 'flex items-start justify-between pt-[16px] pr-[16px] pl-[17px]';
const monthMoveClassName = 'relative mt-[3px] block size-[22px] flex-none touch-target';

const weekdayRowClassName = 'mt-[17px] grid grid-cols-7 px-[16.5px]';
const dayGridClassName = 'mt-[1.5px] grid grid-cols-7 px-[16.5px]';
const dayCellClassName = 'flex h-[39px] items-center justify-center';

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

const weeklyCardClassName = 'relative isolate mx-[20px] mt-[14px] flex min-h-[158px] flex-col overflow-hidden rounded-[22px] bg-[#ffe9dc] pt-[15px] pb-[25px] pl-[16px] dark:bg-[var(--prot-dark-brand-tint)]';

const weeklyChipClassName = 'self-start rounded-[12px] bg-[var(--prot-color-surface-default)] px-[10px] py-[5px] font-bold whitespace-pre text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const weeklyTextColumnClassName = 'mt-[9px] flex max-w-[calc(100%-165px)] flex-col';

const myRewardCardClassName = `mx-[20px] mt-[14px] flex items-start justify-between gap-[12px] rounded-[20px] pt-[11px] pr-[19.08px] pb-[15px] pl-[15px] ${rewardCardClassName}`;

const recentCardClassName = `mx-[20px] mt-[14px] overflow-hidden rounded-[20px] ${rewardCardClassName}`;

const todayRowClassName = 'flex min-h-[64px] items-center gap-[8px] px-[16px] py-[12px]';

const todayTextColumnClassName = `flex flex-none flex-col gap-[var(--prot-shared-itemspacing-2,2px)] ${bodySmallClassName}`;

const pastRowClassName = 'flex items-center gap-[10px] border-t border-[#ebe5e0] px-[16px] py-[12px] dark:border-[var(--prot-dark-border-default)]';

const checkCircleClassName = 'flex-none rounded-[18px] bg-[#fff0e9] dark:bg-[var(--prot-dark-brand-tint)]';

const workoutTypeChipClassName = 'flex-none rounded-[5px] bg-[#f5f5f5] px-[6px] py-[2px] font-bold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-color-supporting-333333)] dark:text-[color:var(--prot-dark-text-primary)]';

const durationChipClassName = 'flex-none rounded-[5px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[7px] py-[2px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]';

const getDurationLabel = (checkIn) => {
    const workoutMinutes = checkIn.workout_seconds === null ? 0 : Math.floor(checkIn.workout_seconds / 60);

    if (workoutMinutes > 0) return formatStayDuration(workoutMinutes);
    if (checkIn.duration_minutes !== null) return formatStayDuration(checkIn.duration_minutes);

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

export default function CheckInBoard({month, tab, checkInCode}) {
    const initialMonth = getValidMonth(month);

    return (
        <main className="pb-[calc(46px+env(safe-area-inset-bottom))]">
            <Suspense fallback={<CalendarCard month={initialMonth} attendedDates={[]} isBusy/>}>
                <CheckInCalendar/>
            </Suspense>
            <GrowthShortcutCard variant="checkIn" className="mx-[20px] mt-[12px]"/>
            <Suspense fallback={<CheckInTabSection selectedTab={getValidTab(tab)}/>}>
                <CheckInTabs/>
            </Suspense>
            <CheckInActions checkInCode={checkInCode}/>
        </main>
    );
}

function CheckInTabs() {
    const {form, setForm} = useQueryForm({tab: ''});

    return <CheckInTabSection selectedTab={getValidTab(form.tab)} onSelectTab={(tab) => setForm({tab})}/>;
}

function CheckInTabSection({selectedTab, onSelectTab = () => {}}) {
    return (
        <>
            <div role="tablist" aria-label="체크인 탭" className="mt-[11px] flex items-start pl-[22px]">
                {checkInTabs.map(checkInTab => (
                    <RewardTabButton key={checkInTab.key} label={checkInTab.label} isSelected={checkInTab.key === selectedTab} onSelect={() => onSelectTab(checkInTab.key)} className={checkInTab.className}/>
                ))}
            </div>
            {selectedTab === HISTORY_TAB ? <RecentCheckIns/> : <RewardTabPanel/>}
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

function CheckInCalendar() {
    const {form, setForm} = useQueryForm({month: getYearMonth(new Date()), per_page: CALENDAR_PER_PAGE});
    const month = getValidMonth(form.month);
    const params = {...form, month};

    const {data, isLoading, isError, isPlaceholderData} = useQuery({
        queryKey: ['check-ins', params],
        queryFn: () => checkInsApi.index(params).then(res => res.data),
    });

    if (isError) return null;

    const moveMonth = (offset) => setForm(prev => ({...prev, month: addMonths(getValidMonth(prev.month), offset)}));

    const isAttendanceLoading = isLoading || isPlaceholderData;
    const attendedDates = isAttendanceLoading ? [] : data.data.map(checkIn => checkIn.checked_in_on);

    return <CalendarCard month={month} attendedDates={attendedDates} isBusy={isAttendanceLoading} onMove={moveMonth}/>;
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

function CalendarCard({month, attendedDates, isBusy, onMove}) {
    const today = formatDate(new Date());

    return (
        <section aria-busy={isBusy} className={calendarSectionClassName}>
            <div className={monthRowClassName}>
                <MonthMoveButton label="이전 달" offset={-1} onMove={onMove}/>
                <h2 className={`relative left-[2px] ${titleClassName}`}>{formatYearMonth(month)}</h2>
                <MonthMoveButton label="다음 달" offset={1} onMove={onMove} iconClassName="rotate-180 -scale-y-100"/>
            </div>

            <WeekdayRow/>

            <div className={dayGridClassName}>
                {getCalendarDays(month).map((calendarDay, index) => {
                    if (calendarDay === null) return <span key={`empty-${index}`} className="h-[39px]"/>;

                    const colorClassName = getDayColorClassName(index % 7);

                    if (attendedDates.includes(calendarDay.date)) {
                        return (
                            <span key={calendarDay.date} className={dayCellClassName}>
                                <AttendanceStamp day={calendarDay.day}/>
                            </span>
                        );
                    }

                    if (calendarDay.date === today) {
                        return (
                            <span key={calendarDay.date} className={dayCellClassName}>
                                <span className={`flex size-[36px] items-center justify-center rounded-[var(--prot-shared-cornerradius-999,999px)] bg-[var(--prot-color-brand-primary)] text-center font-medium text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${bodySmallClassName}`}>{calendarDay.day}</span>
                            </span>
                        );
                    }

                    return <span key={calendarDay.date} className={`${dayCellClassName} text-center font-medium ${bodySmallClassName} ${colorClassName}`}>{calendarDay.day}</span>;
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

const getWeeklyCardCopy = (reward) => {
    const bonus = reward.this_week_bonus;
    if (bonus !== null) {
        return {title: '이번 주 목표 달성!', description: `${bonus.weeks}주 연속 출석 보너스`, amount: formatRewardAmounts(bonus.point, bonus.xp)};
    }

    const nextAmount = formatRewardAmounts(reward.next_bonus_point, reward.next_bonus_xp);
    if (reward.is_this_week_achieved === 1) {
        return {title: '이번 주 목표 달성!', description: `${reward.next_bonus_weeks}주 연속 달성하면 보너스`, amount: nextAmount};
    }

    const remainingCount = WEEKLY_GOAL_DAYS - reward.this_week_attendance_count;
    const isBonusWeek = reward.next_bonus_progress_weeks + 1 === reward.next_bonus_weeks;
    return {
        title: `목표까지 ${remainingCount}번 남았어요`,
        description: isBonusWeek ? `이번 주 달성하면 ${reward.next_bonus_weeks}주 연속 보너스` : `${reward.next_bonus_weeks}주 연속 달성하면 보너스`,
        amount: nextAmount,
    };
};

function RewardTabPanel() {
    const {data: reward, isLoading, isError} = useCheckInRewardQuery();
    const {data: pointSummary, isLoading: isPointLoading, isError: isPointError} = usePointSummaryQuery();

    if (isError) return null;

    return (
        <>
            {isLoading ? <Skeleton className="mx-[20px] mt-[14px] h-[158px] rounded-[22px]"/> : <WeeklyAttendanceCard reward={reward}/>}
            {isPointLoading && <Skeleton className="mx-[20px] mt-[14px] h-[77px] rounded-[20px]"/>}
            {!isPointLoading && !isPointError && pointSummary.is_menu_visible === 1 && <MyRewardCard balance={pointSummary.balance}/>}
        </>
    );
}

function WeeklyAttendanceCard({reward}) {
    const copy = getWeeklyCardCopy(reward);
    const countedDays = Math.min(reward.this_week_attendance_count, WEEKLY_GOAL_DAYS);

    return (
        <Link href={CHECK_IN_REWARD_PATH} className={weeklyCardClassName}>
            <Img className="absolute top-[18px] right-[11px] -z-10 h-[115.5px] w-[154px] max-w-none" src="/images/user-reward/stamp_3d.png" width={154} height={116} alt=""/>
            <span className={weeklyChipClassName}>{`이번 주  ${countedDays} / ${WEEKLY_GOAL_DAYS}회`}</span>
            <div className={weeklyTextColumnClassName}>
                <strong className={`font-bold break-keep text-[23px] leading-[27px] ${rewardPrimaryTextClassName}`}>{copy.title}</strong>
                <span className={`mt-[11px] font-normal break-keep text-[14px] leading-[17px] ${rewardSecondaryTextClassName}`}>{copy.description}</span>
                {copy.amount !== null && (
                    <span className="mt-[6px] font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[22px] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]">{copy.amount}</span>
                )}
            </div>
        </Link>
    );
}

function MyRewardCard({balance}) {
    return (
        <Link href={POINT_EXCHANGE_PATH} className={myRewardCardClassName}>
            <span className="flex min-w-0 flex-col">
                <span className={`font-normal text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>내 포인트</span>
                <span className={`mt-[3px] truncate font-bold text-[25px] leading-[30px] ${rewardPrimaryTextClassName}`}>{formatPoint(balance)}</span>
            </span>
            <span className={`mt-[17px] flex-none font-bold whitespace-pre text-[15px] leading-[18px] ${rewardAccentTextClassName}`}>{'혜택 교환  ›'}</span>
        </Link>
    );
}

function RecentCheckIns() {
    const {data, isLoading, isError} = useRecentCheckInsQuery();

    if (isError) return null;

    return (
        <section aria-busy={isLoading} className={recentCardClassName}>
            <h2 className={`px-[16px] pt-[16px] pb-[4px] font-bold text-[18px] leading-[21px] ${rewardPrimaryTextClassName}`}>최근 출석</h2>
            <RecentCheckInList data={data} isLoading={isLoading}/>
        </section>
    );
}

function RecentCheckInList({data, isLoading}) {
    if (isLoading) return <RecentCheckInListSkeleton/>;

    if (data.data.length === 0) {
        return <EmptyNotice className="px-[16px] pt-[8px] pb-[16px]">아직 출석 기록이 없어요</EmptyNotice>;
    }

    return (
        <ul>
            {data.data.map(checkIn => (
                isToday(checkIn.checked_in_on)
                    ? <TodayCheckInRow key={checkIn.id} checkIn={checkIn}/>
                    : <PastCheckInRow key={checkIn.id} checkIn={checkIn}/>
            ))}
        </ul>
    );
}

function TodayCheckInRow({checkIn}) {
    const {month, day, weekday} = getMonthDayWeekday(checkIn.checked_in_on);
    const durationLabel = getDurationLabel(checkIn);
    const rewardAmounts = formatRewardAmounts(checkIn.reward_point, checkIn.reward_xp);

    return (
        <li>
            <div className={todayRowClassName}>
                <div className={todayTextColumnClassName}>
                    <span className="font-semibold whitespace-nowrap text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">{`${month}월 ${day}일 ${weekday} (오늘)`}</span>
                    <span className="font-normal whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{getCheckInTimeLabel(checkIn)}</span>
                </div>
                <div className="flex min-w-0 flex-1 items-center justify-end gap-[6px]">
                    {checkIn.workout_types.length > 0 && (
                        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-[4px]">
                            {checkIn.workout_types.map(type => <span key={type} className={workoutTypeChipClassName}>{FormatWorkoutType[type]}</span>)}
                        </div>
                    )}
                    {durationLabel !== null && <span className={durationChipClassName}>{durationLabel}</span>}
                </div>
            </div>
            <div className="flex items-center justify-between gap-[8px] px-[16px] pb-[12px]">
                <span className="flex min-w-0 items-center gap-[6px]">
                    <span className={`flex size-[20px] items-center justify-center font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)] ${checkCircleClassName}`} aria-hidden="true">✓</span>
                    <span className="truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                        {checkIn.bonus_weeks === null ? '출석 인증' : `출석 인증, ${checkIn.bonus_weeks}주 보너스`}
                    </span>
                </span>
                {rewardAmounts !== null && <span className={rewardAmountClassName}>{rewardAmounts}</span>}
            </div>
        </li>
    );
}

function PastCheckInRow({checkIn}) {
    const rewardAmounts = formatRewardAmounts(checkIn.reward_point, checkIn.reward_xp);

    return (
        <li className={pastRowClassName}>
            <span className={`size-[36px] pt-[6px] pl-[10px] font-bold text-[18px] leading-[21px] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)] ${checkCircleClassName}`} aria-hidden="true">✓</span>
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className={`truncate font-bold text-[16px] leading-[19px] ${rewardPrimaryTextClassName}`}>{formatMonthDayOrFullDate(checkIn.checked_in_on)}</span>
                <span className={`truncate font-normal text-[13px] leading-[16px] ${rewardSecondaryTextClassName}`}>센터 출석 인증</span>
            </span>
            {rewardAmounts !== null && <span className={rewardAmountClassName}>{rewardAmounts}</span>}
        </li>
    );
}

function RecentCheckInListSkeleton() {
    return (
        <ul>
            {Array.from({length: recentParams.per_page}, (_, index) => (
                <li key={index} className={pastRowClassName}>
                    <Skeleton className="size-[36px] flex-none rounded-[18px]"/>
                    <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <Skeleton as="span" className="my-[1.5px] h-[16px] w-[64px] rounded-[4px]"/>
                        <Skeleton as="span" className="my-[1.5px] h-[13px] w-[84px] rounded-[4px]"/>
                    </span>
                    <Skeleton className="my-[3px] h-[12px] w-[92px] flex-none rounded-[4px]"/>
                </li>
            ))}
        </ul>
    );
}
