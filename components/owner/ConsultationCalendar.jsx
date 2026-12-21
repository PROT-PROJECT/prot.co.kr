import Skeleton from "@/components/app/Skeleton";
import {borderColorClassName} from "@/components/owner/ownerClassNames";
import {ConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {addDays, formatDate, formatMonthDay, getWeekStartDate, isDateText} from "@/lib/util/utils";

const weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

export const getWeekRange = (week) => {
    const startedAt = getWeekStartDate(isDateText(week) ? week : formatDate(new Date()));
    const dates = weekdayLabels.map((label, index) => ({label, date: addDays(startedAt, index)}));

    return {startedAt, endedAt: dates[6].date, dates};
};

const firstHour = 7;
const lastHour = 24;

const getVisitDate = (consultation) => consultation.visited_at.slice(0, 10);
const getVisitHour = (consultation) => Number(consultation.visited_at.slice(11, 13));

const brandEventClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const grayEventClassName = 'bg-[var(--prot-color-text-muted-contrast)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

const gridClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

const weekMoveClassName = 'absolute top-[1px] flex w-[12px] cursor-pointer justify-center text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ConsultationCalendar({weekRange, consultations, isLoading, onChangeWeek, onSelect}) {
    const today = formatDate(new Date());
    const earliestHour = consultations === null || consultations.length === 0 ? firstHour : Math.min(firstHour, ...consultations.map(getVisitHour));
    const hours = Array.from({length: lastHour - earliestHour + 1}, (_, index) => index + earliestHour);

    return (
        <>
            <div className={`relative mt-[20.92px] mr-[20px] mb-[19px] ml-[19px] overflow-clip pb-[2px] rounded-[var(--prot-shared-cornerradius-18,18px)] border bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none ${borderColorClassName}`}>
                <div className={`${gridClassName} h-[52.571px] grid-rows-[52px] border-b-[0.571px] ${borderColorClassName}`}>
                    <span/>
                    {weekRange.dates.map(weekDay => (
                        <div
                            key={weekDay.date}
                            className={`flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] pt-[var(--prot-shared-paddingtop-4,4px)] whitespace-nowrap ${weekDay.date === today ? 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}
                        >
                            <span className="text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold">{weekDay.label}</span>
                            <span className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-medium">{formatMonthDay(weekDay.date)}</span>
                        </div>
                    ))}
                </div>

                <button type="button" aria-label="이전 주" onClick={() => onChangeWeek(addDays(weekRange.startedAt, -7))} className={`${weekMoveClassName} left-[9px]`}>‹</button>
                <button type="button" aria-label="다음 주" onClick={() => onChangeWeek(addDays(weekRange.startedAt, 7))} className={`${weekMoveClassName} right-[9.13px]`}>
                    <span className="block -scale-x-100">‹</span>
                </button>

                {isLoading && (
                    <div aria-busy="true" className="p-[12px]">
                        <Skeleton className="h-[574px] rounded-[12px]"/>
                    </div>
                )}
                {!isLoading && consultations !== null && hours.map(hour => (
                    <div key={hour} className={`${gridClassName} h-[33px] border-b-[0.571px] last:border-b-0 ${borderColorClassName}`}>
                        <span className="pr-[var(--prot-shared-paddingright-4,4px)] text-right text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{hour}</span>
                        {weekRange.dates.map(weekDay => {
                            const slotConsultations = consultations.filter(item => getVisitDate(item) === weekDay.date && getVisitHour(item) === hour);
                            return (
                                <div key={weekDay.date} className={`relative border-l-[0.571px] ${borderColorClassName} ${weekDay.date === today ? 'bg-[var(--prot-color-brand-primary-alpha-2)] dark:bg-transparent' : ''}`}>
                                    {slotConsultations.length > 0 && (
                                        <div className="absolute inset-x-0 top-[6px] flex h-[22px] gap-[2px]">
                                            {slotConsultations.map(consultation => (
                                                <button
                                                    key={consultation.id}
                                                    type="button"
                                                    onClick={() => onSelect(consultation)}
                                                    className={`flex h-full min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-5,5px)] px-[4px] ${consultation.status === ConsultationStatus.PENDING ? brandEventClassName : grayEventClassName}`}
                                                >
                                                    <span className="min-w-0 truncate text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-extrabold">{consultation.center_user.name} / {FormatConsultationPurpose[consultation.purpose]}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </>
    );
}
