'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useDragScroll from "@/hooks/useDragScroll";
import {captionClassName, labelClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";
import {formatMinutesOfDay, getMinutesOfDay} from "@/lib/util/utils";

const hourHeight = 21.5;

const headerHeight = 57;

const timeAxisWidth = 46;

const defaultStartHour = 8;
const defaultEndHour = 22;

const minColumnWidth = 95;
const maxFittedColumnCount = 5;

const lessonChipHeight = 18;
const lessonChipOffset = 1.75;

const borderLineClassName = 'bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]';

const getHourRange = (trainers) => {
    const times = trainers.flatMap(trainer => [...trainer.work_hours, ...trainer.lessons]);
    const earliestMinutes = Math.min(defaultStartHour * 60, ...times.map(time => getMinutesOfDay(time.start_time)));
    const latestMinutes = Math.max(defaultEndHour * 60, ...times.map(time => getMinutesOfDay(time.end_time)));
    const startHour = Math.floor(earliestMinutes / 60);
    const endHour = Math.min(Math.ceil(latestMinutes / 60), 24);

    return [startHour - (startHour % 2), endHour + (endHour % 2)];
};

const getColumnHours = (trainer) => {
    const times = trainer.work_hours.length > 0 ? trainer.work_hours : trainer.lessons;
    const startTimes = times.map(time => time.start_time).sort();
    const endTimes = times.map(time => time.end_time).sort();

    return `${startTimes[0]}–${endTimes[endTimes.length - 1]}`;
};

export default function DashboardTimetableCard() {
    const {data, isLoading} = useQuery({
        queryKey: ['owner', 'dashboard', 'trainer-timetable'],
        queryFn: () => ownerDashboardApi.trainerTimetable().then(response => response.data.data),
    });

    return (
        <section className="flex min-w-0 flex-col rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] pt-[15px] pr-[23px] pb-[17px] pl-[21px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
            <div className="flex items-start justify-between gap-[12px]">
                <h2 className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>트레이너 일일 PT 시간표</h2>
                {isLoading && <Skeleton className="mt-[7px] h-[14px] w-[110px] flex-none rounded-[4px]"/>}
                {data !== undefined && (
                    <p className={`mt-[4px] flex-none font-semibold whitespace-nowrap ${labelClassName} ${primaryTextClassName}`}>{`소속 ${data.trainer_count}명, PT ${data.lesson_count}건`}</p>
                )}
            </div>

            <div className="mt-[39px] mr-[-2px] min-h-[376px]">
                {isLoading && <Skeleton className="h-[376px] rounded-[8px]"/>}
                {data !== undefined && data.trainers.length === 0 && <EmptyNotice className="pt-[20px]">오늘 근무하거나 수업이 있는 트레이너가 없어요</EmptyNotice>}
                {data !== undefined && data.trainers.length > 0 && <Timetable trainers={data.trainers}/>}
            </div>

            <div className={`mt-[5px] mr-[-2px] h-px ${borderLineClassName}`}/>
            <div className={`mt-[13px] flex h-[20px] items-start font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>
                <span className="flex w-[104px] items-center gap-[6px]">
                    <span className="mt-[4px] size-[12px] flex-none self-start rounded-[2px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-surface-elevated)]"/>
                    근무 시간
                </span>
                <span className="flex w-[94px] gap-[8px]">
                    <span>✓</span>
                    {data === undefined ? '완료' : `완료 ${data.completed_count}건`}
                </span>
                <span className="flex items-center gap-[6px]">
                    <span className="mt-[4px] size-[12px] flex-none self-start rounded-[4px] bg-[var(--prot-color-brand-primary-alpha-8)] dark:bg-[var(--prot-dark-brand-tint)]"/>
                    {data === undefined ? '예약' : `예약 ${data.lesson_count - data.completed_count}건`}
                </span>
            </div>
        </section>
    );
}

const getLessonChipColorClassName = (trainer, lesson) => {
    if (lesson.is_completed !== 1) return 'bg-[var(--prot-color-brand-primary-alpha-8)] dark:bg-[var(--prot-dark-brand-tint)]';

    const startMinutes = getMinutesOfDay(lesson.start_time);
    const isInWorkHours = trainer.work_hours.some(workHour => getMinutesOfDay(workHour.start_time) <= startMinutes && startMinutes < getMinutesOfDay(workHour.end_time));

    return isInWorkHours
        ? 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-border-default)]'
        : 'bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-border-default)]';
};

function Timetable({trainers}) {
    const dragScrollRef = useDragScroll();
    const [startHour, endHour] = getHourRange(trainers);
    const hours = Array.from({length: endHour - startHour + 1}, (_, index) => startHour + index);
    const getTop = (minutes) => headerHeight + (minutes - startHour * 60) * hourHeight / 60;
    const gridHeight = getTop(endHour * 60);
    const lessonTopsByTrainer = trainers.map(trainer => trainer.lessons.reduce((tops, lesson) => {
        const timeTop = getTop(getMinutesOfDay(lesson.start_time)) + lessonChipOffset;
        const previousBottom = tops.length === 0 ? -Infinity : tops[tops.length - 1] + lessonChipHeight + 1;
        return [...tops, Math.max(timeTop, previousBottom)];
    }, []));
    const lastChipBottom = Math.max(0, ...lessonTopsByTrainer.flat().map(top => top + lessonChipHeight));
    const tableHeight = Math.max(gridHeight + 9, lastChipBottom + 1);
    const isScrollable = trainers.length > maxFittedColumnCount;

    return (
        <div className="relative flex items-start">
            <div className={`relative flex-none font-medium ${captionClassName} ${secondaryTextClassName}`} style={{width: `${timeAxisWidth}px`, height: `${tableHeight}px`}}>
                <span className="absolute top-[8px] left-0">시각</span>
                {hours.filter(hour => hour % 2 === 0).map(hour => (
                    <span key={hour} className="absolute left-0" style={{top: `${getTop(hour * 60) - 9}px`}}>{formatMinutesOfDay(hour * 60)}</span>
                ))}
            </div>

            <div ref={dragScrollRef} className="relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:thin]">
                <div
                    className="relative grid"
                    style={isScrollable
                        ? {height: `${tableHeight}px`, gridTemplateColumns: `repeat(${trainers.length}, minmax(${minColumnWidth}px, 1fr))`, minWidth: `${trainers.length * minColumnWidth}px`}
                        : {height: `${tableHeight}px`, gridTemplateColumns: `repeat(${trainers.length}, minmax(0, 1fr))`}}
                >
                    {hours.map(hour => (
                        <span key={hour} className={`pointer-events-none absolute inset-x-0 z-[1] h-px ${borderLineClassName} ${hour % 2 === 0 ? '' : 'opacity-40'}`} style={{top: `${getTop(hour * 60)}px`}}/>
                    ))}

                    {trainers.map((trainer, trainerIndex) => (
                        <div key={trainer.trainer_id} className="relative min-w-0">
                            <p className={`absolute inset-x-[4px] top-px truncate text-center font-bold ${labelClassName} ${primaryTextClassName}`}>{trainer.name}</p>
                            <p className={`absolute inset-x-[4px] top-[25px] truncate text-center font-normal ${captionClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{getColumnHours(trainer)}</p>

                            {trainerIndex > 0 && <span className={`absolute left-0 z-[1] w-px opacity-50 ${borderLineClassName}`} style={{top: `${headerHeight}px`, height: `${gridHeight - headerHeight}px`}}/>}

                            {trainer.work_hours.map(workHour => (
                                <span
                                    key={`${workHour.start_time}-${workHour.end_time}`}
                                    className="absolute inset-x-[2px] rounded-[3px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-surface-elevated)]"
                                    style={{top: `${getTop(getMinutesOfDay(workHour.start_time))}px`, height: `${(getMinutesOfDay(workHour.end_time) - getMinutesOfDay(workHour.start_time)) * hourHeight / 60}px`}}
                                />
                            ))}

                            {trainer.lessons.map((lesson, lessonIndex) => (
                                <span
                                    key={lesson.id}
                                    className={`absolute inset-x-[3px] z-[2] flex items-center justify-center gap-[3px] rounded-[4px] px-[5px] whitespace-nowrap ${captionClassName} ${getLessonChipColorClassName(trainer, lesson)}`}
                                    style={{top: `${lessonTopsByTrainer[trainerIndex][lessonIndex]}px`}}
                                >
                                    {lesson.is_completed === 1 && <span aria-label="완료" className={`font-bold ${secondaryTextClassName}`}>✓</span>}
                                    <span className={`font-semibold ${primaryTextClassName}`}>{lesson.start_time}</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
