import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";

export const periodButtonBaseClassName = 'flex cursor-pointer items-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export const dateRangeButtonClassName = `${periodButtonBaseClassName} h-[36px] w-[223.66px] gap-[8px] pr-[11.67px] pl-[11.67px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

export const periodListButtonClassName = `${periodButtonBaseClassName} h-[38px] gap-[8px] px-[12.5px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]`;

const chevronIcon = <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>;

export function DateRangeButtonContent({dateRangeLabel}) {
    return (
        <>
            <ThemeImg className="size-[16px] flex-none" src="/images/owner-common/icon_calendar.svg" darkSrc="/images/owner-common/icon_calendar_dark.svg" width={16} height={16} alt=""/>
            {dateRangeLabel === null
                ? <span className="flex-1"><Skeleton as="span" className="block h-[14px] w-[150px] rounded-[4px]"/></span>
                : <span className="mb-[1.34px] flex-1 text-left">{dateRangeLabel}</span>}
            {chevronIcon}
        </>
    );
}

export function PeriodListButtonContent({periodLabel}) {
    return (
        <>
            <span>{periodLabel}</span>
            {chevronIcon}
        </>
    );
}
