'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import HomeIconDot from "@/components/app/HomeIconDot";
import Skeleton from "@/components/app/Skeleton";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerPendingBookingCountQuery from "@/hooks/useTrainerPendingBookingCountQuery";
import trainerAvailabilitiesApi from "@/lib/api/trainer/trainerAvailabilitiesApi";
import {addDays, formatDate, formatMonthDay, formatSameDayEndTime, formatTime, getMinutesOfDay, getMonthDayWeekday} from "@/lib/util/utils";

const firstHour = 6;

const lastHour = 24;

const hours = Array.from({length: lastHour - firstHour + 1}, (_, index) => firstHour + index);

const weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

const hourHeight = 28;

const columnClassNames = ['col-start-2', 'col-start-3', 'col-start-4', 'col-start-5', 'col-start-6', 'col-start-7', 'col-start-8'];

const gridColumnsClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

const lineClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const legendTextClassName = `font-normal whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`;

const weekQueryKey = (date) => ['trainer', 'availabilities', {date}];

const skeletonSlots = [
    {dayIndex: 0, startTime: '09:00', endTime: '12:00'},
    {dayIndex: 1, startTime: '14:00', endTime: '18:00'},
    {dayIndex: 2, startTime: '10:00', endTime: '13:00'},
    {dayIndex: 3, startTime: '15:00', endTime: '20:00'},
    {dayIndex: 4, startTime: '09:00', endTime: '12:00'},
    {dayIndex: 5, startTime: '11:00', endTime: '15:00'},
];

const toOffset = (time) => (getMinutesOfDay(time) / 60 - firstHour) * hourHeight;

const getLessonEndTime = (lesson) => formatSameDayEndTime(lesson.scheduled_started_at, lesson.scheduled_ended_at);

const getSlotStyle = (startTime, endTime) => {
    const top = Math.max(toOffset(startTime), 0);
    const bottom = toOffset(endTime);
    if (bottom <= top) return null;

    return {marginTop: `${top}px`, height: `${bottom - top}px`};
};

const formatWeekRange = (startedOn, endedOn) => {
    const start = getMonthDayWeekday(startedOn);
    const end = getMonthDayWeekday(endedOn);

    return start.month === end.month ? `${formatMonthDay(startedOn)} ~ ${end.day}일` : `${formatMonthDay(startedOn)} ~ ${formatMonthDay(endedOn)}`;
};

export default function TrainerWeekSchedule() {
    const today = formatDate(new Date());
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: week, isError: isWeekError} = useQuery({
        queryKey: weekQueryKey(today),
        queryFn: () => trainerAvailabilitiesApi.index({date: today}).then(response => response.data.data),
        enabled: canLoadCenterData,
    });
    const {data: pendingBookingCount, isError: isPendingBookingCountError} = useTrainerPendingBookingCountQuery(canLoadCenterData);
    const lessonSheet = useLessonDetailSheet();
    const hasPendingBooking = hasCenter && !isPendingBookingCountError && pendingBookingCount !== undefined && pendingBookingCount > 0;

    const dates = week === undefined ? null : weekdayLabels.map((_, index) => addDays(week.started_on, index));
    const getColumnClassName = (dateTime) => columnClassNames[dates.indexOf(formatDate(dateTime))];
    const isToday = (index) => dates !== null && dates[index] === today;
    const isWeekLoading = !isChecked || (hasCenter && week === undefined && !isWeekError);

    return (
        <>
            <header className="flex items-start justify-between gap-[12px] pr-[19.996px] pl-[20px]">
                <div className="mt-[6px] flex min-w-0 flex-col gap-[1.99px]">
                    <h1 className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">일정</h1>
                    {week !== undefined && (
                        <p className="font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatWeekRange(week.started_on, week.ended_on)}</p>
                    )}
                    {isWeekLoading && <Skeleton className="my-[3px] h-[14px] w-[100px] rounded-[4px]"/>}
                </div>
                <div className="mt-[14.9px] flex flex-none items-start gap-[8px]">
                    <Link href="/trainer/schedule/requests" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <ThemeImg className="h-[24px] w-[24.1875px] max-w-none" src="/images/trainer-schedule/icon_requests.svg" darkSrc="/images/trainer-schedule/icon_requests_dark.svg" width={24} height={24} alt="수업 예약 승인"/>
                        {hasPendingBooking && <HomeIconDot className="top-[1.1px] left-[20.19px]"/>}
                    </Link>
                    <Link href="/trainer/schedule/all" className="relative mt-[0.998px] block size-[22.004px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[4px] before:-right-[11px]">
                        <ThemeImg className="size-[22.004px]" src="/images/trainer-schedule/icon_calendar.svg" darkSrc="/images/trainer-schedule/icon_calendar_dark.svg" width={22} height={22} alt="전체 일정"/>
                    </Link>
                </div>
            </header>

            <main>
                <div className="mt-[22.01px] flex flex-wrap gap-[13px] px-[24px]">
                    <span className="flex h-[13px] items-center gap-[5px]">
                        <span className="h-[10px] w-[14px] flex-none rounded-[3px] border border-dashed border-[var(--prot-color-status-success)] bg-[var(--prot-color-status-success-alpha-12)] dark:border-[var(--prot-dark-feedback-success)] dark:bg-[var(--prot-dark-feedback-successSurface)]"/>
                        <span className={legendTextClassName}>가능</span>
                    </span>
                    <span className="flex h-[13px] items-center gap-[5px]">
                        <span className="h-[10px] w-[14px] flex-none rounded-[3px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                        <span className={legendTextClassName}>마감</span>
                    </span>
                </div>

                {isChecked && !hasCenter && <NoCenterNotice className="mt-[4px] px-[24px]"/>}

                <div aria-busy={isWeekLoading ? 'true' : undefined} className="relative mx-[20px] mt-[4px] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none">
                    <div className={`${gridColumnsClassName} h-[56.571px] border-b-[0.571px] ${lineClassName}`}>
                        <div/>
                        {weekdayLabels.map((weekday, index) => {
                            const isHighlighted = isToday(index);

                            return (
                                <div key={weekday} className={`flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] self-start pt-[var(--prot-shared-paddingtop-8,8px)] pb-[var(--prot-shared-paddingbottom-8,8px)] whitespace-nowrap ${isHighlighted ? 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]' : ''}`}>
                                    <span className={`font-bold ${captionClassName} ${isHighlighted ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>{weekday}</span>
                                    {dates === null ? (
                                        <span className="py-[3px]">{isWeekLoading ? <Skeleton className="h-[14px] w-[16px] rounded-[4px]"/> : <span className="block h-[14px]"/>}</span>
                                    ) : (
                                        <span className={`font-extrabold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${isHighlighted ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]'}`}>{getMonthDayWeekday(dates[index]).day}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div>
                        {hours.map(hour => (
                            <div key={hour} className={`${gridColumnsClassName} h-[28px] border-b-[0.571px] last:border-b-0 ${lineClassName}`}>
                                <span className={`h-[25.43px] pt-[var(--prot-shared-paddingtop-2,2px)] pr-[var(--prot-shared-paddingright-4,4px)] text-right font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>{hour}</span>
                                {weekdayLabels.map((weekday, index) => (
                                    <div key={weekday} className={`h-[25.43px] border-l-[0.571px] ${lineClassName} ${isToday(index) ? 'bg-[var(--prot-color-brand-primary-alpha-2)] dark:bg-[var(--prot-dark-surface-elevated)]' : ''}`}/>
                                ))}
                            </div>
                        ))}
                    </div>

                    {isWeekLoading && (
                        <div className={`pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`}>
                            {skeletonSlots.map(slot => (
                                <div key={slot.dayIndex} style={getSlotStyle(slot.startTime, slot.endTime)} className={`row-start-1 mx-[2px] self-start ${columnClassNames[slot.dayIndex]}`}>
                                    <Skeleton className="size-full rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                                </div>
                            ))}
                        </div>
                    )}
                    {week !== undefined && (
                        <div className={`pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`}>
                            {week.availabilities.map(availability => {
                                const slotStyle = getSlotStyle(availability.start_time, availability.end_time);
                                if (slotStyle === null) return null;

                                return (
                                    <div key={`available-${availability.date}-${availability.start_time}`} style={slotStyle} className={`row-start-1 mx-[2px] self-start rounded-[var(--prot-shared-cornerradius-6,6px)] border border-dashed border-[var(--prot-color-status-success-alpha-53)] bg-[var(--prot-color-status-success-alpha-12)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-feedback-successSurface)] ${getColumnClassName(availability.date)}`}/>
                                );
                            })}
                            {week.lessons.map(lesson => {
                                const slotStyle = getSlotStyle(formatTime(lesson.scheduled_started_at), getLessonEndTime(lesson));
                                if (slotStyle === null) return null;

                                return (
                                    <button
                                        key={`closed-${lesson.id}`}
                                        type="button"
                                        aria-haspopup="dialog"
                                        aria-label={`${lesson.center_user.name} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatTime(lesson.scheduled_started_at)} 수업`}
                                        onClick={() => lessonSheet.open(lesson)}
                                        style={slotStyle}
                                        className={`pointer-events-auto row-start-1 mx-[3px] flex min-w-0 cursor-pointer items-center justify-center self-start overflow-hidden rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-brand-primary)] px-[2px] dark:bg-[var(--prot-dark-brand-primary)] ${getColumnClassName(lesson.scheduled_started_at)}`}
                                    >
                                        <span className={`min-w-0 truncate text-center font-extrabold text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)] ${captionClassName}`}>{lesson.center_user.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            <LessonDetailSheet {...lessonSheet.sheetProps}/>
        </>
    );
}
