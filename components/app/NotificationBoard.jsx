'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import CountBadge, {countBadgeShapeClassName} from "@/components/app/CountBadge";
import Skeleton from "@/components/app/Skeleton";
import useDragScroll from "@/hooks/useDragScroll";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';
const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const groupTitleClassName = `pl-[8px] font-extrabold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`;

const todaySectionClassName = 'mt-[27px] px-[20px]';
const pastSectionClassName = 'mt-[21px] px-[20px]';
const todayListClassName = 'mt-[4px] flex flex-col gap-[8px]';
const pastListClassName = 'mt-[7px] flex flex-col gap-[8px]';

const countBadgeClassName = 'mt-[1px] ml-[4px]';

const chipClassName = 'flex flex-none cursor-pointer items-center gap-[5px] rounded-[100px] border py-[6px] px-[11px] whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-text-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const notificationIcons = {
    calendar: {src: '/images/user-notifications/icon_calendar.svg', darkSrc: '/images/user-notifications/icon_calendar.svg'},
    bell: {src: '/images/user-notifications/icon_bell.svg', darkSrc: '/images/user-notifications/icon_bell_dark.svg'},
};

const notificationCardClassName = 'relative flex min-h-[66px] items-start gap-[var(--prot-shared-itemspacing-7,7px)] rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[13px] pr-[21px] pb-[11px] pl-[15px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const notificationIconBoxClassName = 'flex size-[37.996px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)]';

const upcomingSectionClassName = 'mx-[20px] mt-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] pt-[10px] pr-[14px] pb-[17px] pl-[14px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

const upcomingTitleClassName = `ml-[1px] font-extrabold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${captionClassName}`;

const upcomingRowClassName = 'mt-[7px] flex items-center justify-between';

const upcomingSummaryClassName = 'flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-10,10px)]';

const upcomingDateBoxClassName = 'flex h-[44px] w-[46px] flex-none flex-col items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)]';

const upcomingTextColumnClassName = `flex max-w-[153px] min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)] ${bodySmallClassName}`;

const upcomingBadgeClassName = `flex h-[32px] w-[58px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelSmallClassName}`;

export function NotificationHeader({fallbackHref, onReadAll, isReadAllDisabled = false}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[12.34px] pt-[8.33px]">
            <BackButton fallbackHref={fallbackHref} className="mt-[1.67px] ml-[7.66px]"/>
            <h1 className={`font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>알림</h1>
            <button type="button" onClick={onReadAll} disabled={isReadAllDisabled} className={`relative mt-[2.67px] cursor-pointer justify-self-end font-semibold before:absolute before:-inset-x-[4px] before:-top-[12px] before:-bottom-[8px] whitespace-nowrap disabled:cursor-default ${bodySmallClassName} ${secondaryTextClassName}`}>모두 읽음</button>
        </header>
    );
}

export function NotificationChipList({categories, selectedKey, onSelectCategory, isCountLoading = false}) {
    const dragScrollRef = useDragScroll();

    return (
        <div ref={dragScrollRef} aria-busy={isCountLoading || undefined} className="mt-[15.67px] flex gap-[6px] overflow-x-auto px-[20px] scrollbar-hidden">
            {categories.map(category => {
                const isSelected = category.key === selectedKey;
                return (
                    <button key={category.key} type="button" aria-pressed={isSelected} onClick={() => onSelectCategory(category.key)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                        <span className={`${bodySmallClassName} ${isSelected ? 'font-extrabold' : `font-semibold ${secondaryTextClassName}`}`}>{category.label}</span>
                        {isCountLoading ? (
                            <Skeleton className="my-[3px] h-[12px] w-[8px] rounded-[2px]"/>
                        ) : (
                            <span className={`font-bold ${captionClassName} ${isSelected ? '' : tertiaryTextClassName}`}>{category.count}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export function UpcomingScheduleSection({upcomingSchedule, href, onClick}) {
    return (
        <section className={upcomingSectionClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            <Link href={href} onClick={onClick} className={upcomingRowClassName}>
                <div className={upcomingSummaryClassName}>
                    <span className={`${upcomingDateBoxClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)]`}>
                        <span className={`font-bold whitespace-nowrap dark:text-[color:var(--prot-dark-text-on-brand-contrast)] ${captionClassName}`}>{upcomingSchedule.month}</span>
                        <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] dark:text-[color:var(--prot-dark-background-main)]">{upcomingSchedule.day}</span>
                    </span>
                    <span className={upcomingTextColumnClassName}>
                        <span className={`truncate font-extrabold ${primaryTextClassName}`}>{upcomingSchedule.name}</span>
                        <span className={`truncate font-normal ${secondaryTextClassName}`}>{upcomingSchedule.detail}</span>
                    </span>
                </div>
                <span className={upcomingBadgeClassName}>바로가기</span>
            </Link>
        </section>
    );
}

export function UpcomingScheduleSkeleton() {
    return (
        <section aria-busy="true" className={upcomingSectionClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            <div className={upcomingRowClassName}>
                <div className={upcomingSummaryClassName}>
                    <Skeleton className={upcomingDateBoxClassName}/>
                    <div className={upcomingTextColumnClassName}>
                        <Skeleton className="my-[3px] h-[14px] w-[90px] max-w-full rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[140px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
                <span className={upcomingBadgeClassName}>바로가기</span>
            </div>
        </section>
    );
}

export function NotificationTodaySection({count, children}) {
    return (
        <section className={todaySectionClassName}>
            <div className="flex items-start">
                <h2 className={groupTitleClassName}>오늘</h2>
                {count > 0 && <CountBadge count={count} className={countBadgeClassName}/>}
            </div>
            <ul className={todayListClassName}>
                {children}
            </ul>
        </section>
    );
}

export function NotificationPastSection({children}) {
    return (
        <section className={pastSectionClassName}>
            <h2 className={groupTitleClassName}>지난 날</h2>
            <ul className={pastListClassName}>
                {children}
            </ul>
        </section>
    );
}

export function NotificationCard({notification, isUnread, onOpen}) {
    const icon = notificationIcons[notification.icon];

    const content = (
        <>
            <span className={`${notificationIconBoxClassName} bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]`}>
                <ThemeImg className="flex-none" src={icon.src} darkSrc={icon.darkSrc} width={18.004} height={18.004} alt=""/>
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className={`truncate pr-[6px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{notification.title}</p>
                <p className="flex items-end gap-[var(--prot-shared-itemspacing-4,4px)] font-normal">
                    <span className={`min-w-0 flex-1 ${bodySmallClassName} ${secondaryTextClassName}`}>{notification.message}</span>
                    <span className={`flex flex-none gap-[var(--prot-shared-itemspacing-2,2px)] whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${tertiaryTextClassName}`}>
                        {notification.date && <span>{notification.date}</span>}
                        <span>{notification.time}</span>
                    </span>
                </p>
            </div>
            {isUnread && (
                <span className="absolute top-[23px] right-[15px] size-[7px] -translate-y-1/2 rounded-[var(--prot-shared-cornerradius-7,7px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
            )}
        </>
    );

    return (
        <li>
            {notification.href === null ? (
                <div className={notificationCardClassName}>{content}</div>
            ) : (
                <Link href={notification.href} onClick={onOpen} className={notificationCardClassName}>{content}</Link>
            )}
        </li>
    );
}

function NotificationCardSkeleton() {
    return (
        <li className={notificationCardClassName}>
            <Skeleton className={notificationIconBoxClassName}/>
            <div className="flex min-w-0 flex-1 flex-col">
                <Skeleton className="my-[3px] h-[14px] w-[130px] max-w-full rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[200px] max-w-full rounded-[4px]"/>
            </div>
        </li>
    );
}

const skeletonCardIds = [1, 2];

export function NotificationListSkeleton() {
    return (
        <div aria-busy="true">
            <section className={todaySectionClassName}>
                <div className="flex items-start">
                    <h2 className={groupTitleClassName}>오늘</h2>
                    <Skeleton className={`${countBadgeClassName} ${countBadgeShapeClassName} w-[18.004px]`}/>
                </div>
                <ul className={todayListClassName}>
                    {skeletonCardIds.map(cardId => <NotificationCardSkeleton key={cardId}/>)}
                </ul>
            </section>
            <section className={pastSectionClassName}>
                <h2 className={groupTitleClassName}>지난 날</h2>
                <ul className={pastListClassName}>
                    {skeletonCardIds.map(cardId => <NotificationCardSkeleton key={cardId}/>)}
                </ul>
            </section>
        </div>
    );
}
