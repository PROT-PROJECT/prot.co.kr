import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {LessonStatus} from "@/enums/statuses";
import {formatTime, getLessonBodyPartLabel} from "@/lib/util/utils";

const rowClassName = 'flex items-center gap-[12px] rounded-[16px] border';

const defaultCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[13.667px] py-[11.667px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] px-[14.333px] py-[12.333px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const stateClassNames = {
    default: {
        card: defaultCardClassName,
        time: 'text-[color:var(--prot-color-text-primary)]',
    },
    disabled: {
        card: `${defaultCardClassName} opacity-55`,
        time: 'text-[color:var(--prot-color-text-primary)]',
    },
    selected: {
        card: selectedCardClassName,
        time: 'text-[color:var(--prot-light-brand-cta-accessible)]',
    },
};

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const badgeClassName = 'flex h-[24px] flex-none items-center rounded-[6px] bg-[var(--prot-color-supporting-feedeb)] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:bg-[var(--prot-dark-surface-elevated)]';

const lessonRowStates = {
    [LessonStatus.SCHEDULED]: 'default',
    [LessonStatus.IN_PROGRESS]: 'selected',
    [LessonStatus.COMPLETED]: 'disabled',
};

export const toScheduleRow = (lesson) => ({
    id: lesson.id,
    time: formatTime(lesson.scheduled_started_at),
    name: lesson.center_user.name,
    detail: [
        getLessonBodyPartLabel(lesson),
        lesson.round === 1 ? '신규' : `${lesson.round}회차`,
    ].filter(Boolean).join(', '),
    isNew: lesson.round === 1,
    hasCheckBadge: lesson.journal !== null && lesson.journal.saved_at !== null,
    state: lessonRowStates[lesson.status],
});

export default function ScheduleRow({schedule, onClick}) {
    const classNames = stateClassNames[schedule.state];
    const isSelected = schedule.state === 'selected';

    return (
        <button type="button" aria-haspopup="dialog" onClick={onClick} className={`w-full cursor-pointer text-left ${rowClassName} ${classNames.card}`}>
            <span className={`w-[44px] flex-none text-center font-extrabold whitespace-nowrap ${bodySmallClassName} ${classNames.time} dark:text-[color:var(--prot-dark-text-primary)]`}>{schedule.time}</span>
            <span className="h-[36px] w-px flex-none bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
            {schedule.initial && (
                <span className={`flex size-[34px] flex-none items-center justify-center rounded-[17px] bg-[var(--prot-color-brand-primary)] text-center font-extrabold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]`}>{schedule.initial}</span>
            )}
            <span className={`flex min-w-0 flex-1 flex-col ${schedule.initial ? 'gap-[1.99px]' : 'gap-[2px]'}`}>
                <span className="flex items-center gap-[5.99px]">
                    <span className={`min-w-0 truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{schedule.name}</span>
                    {schedule.isNew && (
                        <span className={`px-[4.5px] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)] ${badgeClassName}`}>NEW</span>
                    )}
                    {schedule.hasRecordBadge && (
                        <span className={`px-[8px] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)] ${badgeClassName}`}>일지 작성</span>
                    )}
                    {schedule.hasCheckBadge && (
                        <span className="flex flex-none items-center rounded-[6px] bg-[var(--prot-color-status-success-alpha-10)] px-[8px] py-[3px] dark:bg-[var(--prot-dark-feedback-successSurface)]">
                            <ThemeImg className="flex-none" src="/images/trainer-home/icon_check.svg" darkSrc="/images/trainer-home/icon_check_dark.svg" width={10} height={10} alt=""/>
                        </span>
                    )}
                </span>
                <span className={`truncate font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{schedule.detail}</span>
            </span>
            {isSelected
                ? <Img className="flex-none" src="/images/app-common/icon_chevron_right_brand.svg" width={18} height={18} alt=""/>
                : <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>}
        </button>
    );
}

export function ScheduleRowSkeleton() {
    return (
        <div className={`${rowClassName} ${defaultCardClassName}`}>
            <span className="flex w-[44px] flex-none justify-center">
                <Skeleton className="my-[3px] h-[14px] w-[38px] rounded-[4px]"/>
            </span>
            <span className="h-[36px] w-px flex-none bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-text-primary)]"/>
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[90px] rounded-[4px]"/>
            </span>
        </div>
    );
}
