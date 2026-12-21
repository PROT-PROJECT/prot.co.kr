import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import CountBadge from "@/components/app/CountBadge";
import Skeleton from "@/components/app/Skeleton";

const rowClassName = 'flex h-[80.576px] items-start border-b-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[3.65px] pl-[3.99px] dark:border-[var(--prot-dark-border-default)]';

const avatarClassName = 'mt-[14px] flex size-[51.996px] flex-none items-center justify-center rounded-[25.998px]';

const getTextColumnClassName = (hasAvatar) => `mr-[11.99px] flex min-w-0 flex-1 flex-col ${hasAvatar ? 'ml-[14.01px]' : 'ml-[2px]'}`;

export function MessageListLayout({fallbackHref, children}) {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="relative left-[0.77px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">메시지</h1>
            </header>

            <main className="mt-[17.87px] pr-[19.99px] pl-[20.01px]">
                {children}
            </main>
        </div>
    );
}

export function MessageListRow({href, hasAvatar = true, initial, name, lastMessage, time, unreadCount}) {
    return (
        <li>
            <Link href={href} className={`cursor-pointer ${rowClassName}`}>
                {hasAvatar && (
                    <span className={`${avatarClassName} bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{initial}</span>
                )}
                <span className={getTextColumnClassName(hasAvatar)}>
                    <span className="mt-[17.28px] truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{name}</span>
                    <span className="mt-[0.43px] truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{lastMessage}</span>
                </span>
                <span className="flex flex-none flex-col items-end">
                    <span className="mt-[18.14px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{time}</span>
                    {unreadCount > 0 && <CountBadge count={unreadCount} className="mt-[4.71px] mr-[0.35px]"/>}
                </span>
            </Link>
        </li>
    );
}

const skeletonRowIds = [1, 2];

export function MessageListSkeleton({hasAvatar = true}) {
    return (
        <ul aria-busy="true">
            {skeletonRowIds.map(rowId => (
                <li key={rowId} className={rowClassName}>
                    {hasAvatar && <Skeleton className={avatarClassName}/>}
                    <div className={getTextColumnClassName(hasAvatar)}>
                        <div className="mt-[17.28px] py-[4px]">
                            <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                        </div>
                        <div className="mt-[0.43px] py-[3px]">
                            <Skeleton className="h-[14px] w-[170px] max-w-full rounded-[4px]"/>
                        </div>
                    </div>
                    <div className="mt-[18.14px] flex-none py-[3px]">
                        <Skeleton className="h-[12px] w-[44px] rounded-[4px]"/>
                    </div>
                </li>
            ))}
        </ul>
    );
}
