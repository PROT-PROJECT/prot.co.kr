'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {getAdminMenuGroups} from "@/components/admin/adminRoles";
import {borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {ADMIN_MENU_GROUPS} from "@/lib/util/constants";
import {formatNumber, isPathUnder} from "@/lib/util/utils";

export const adminMenuCountQueryKey = 'adminMenuCount';

const menuRowClassName = 'flex w-full items-center gap-[11px] rounded-[10px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] whitespace-nowrap';

const countBadgeClassName = 'ml-auto flex h-[17.33px] flex-none items-center rounded-[6px]';

const findCurrentGroupKey = (pathname) => ADMIN_MENU_GROUPS.find(group => group.items.some(item => isPathUnder(pathname, item.href)))?.key;

function AdminMenuCount({countUrl, countLabel, isSelected}) {
    const countQuery = useQuery({
        queryKey: [adminMenuCountQueryKey, countUrl],
        queryFn: async () => {
            const response = await axiosInstance.get(countUrl, {params: {per_page: 1}});
            return response.data.meta.total;
        },
    });

    if (countLabel && (countQuery.isLoading || countQuery.data === 0)) return null;
    if (countQuery.isLoading) return <Skeleton className={`${countBadgeClassName} w-[30px]`}/>;
    if (countQuery.isError) return null;

    return (
        <span className={`${countBadgeClassName} px-[7.295px] font-bold ${captionClassName} ${isSelected
            ? 'bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]'
            : `bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)] ${secondaryTextClassName}`}`}>
            {countLabel ? `${countLabel} ${formatNumber(countQuery.data)}` : formatNumber(countQuery.data)}
        </span>
    );
}

function AdminSideNavSkeleton() {
    return (
        <div aria-busy="true" className="flex flex-col gap-[2px]">
            {ADMIN_MENU_GROUPS.map(group => (
                <div key={group.key} className="flex h-[40px] items-center gap-[11px] pr-[10px] pl-[12px]">
                    <Skeleton className="size-[20px] flex-none rounded-[6px]"/>
                    <Skeleton className="h-[14px] w-[88px] rounded-[4px]"/>
                </div>
            ))}
        </div>
    );
}

export default function AdminSideNav() {
    const pathname = usePathname();
    const {data: admin, isError: isAdminError} = useAdminMe();
    const currentGroupKey = findCurrentGroupKey(pathname);
    const [openGroupKeys, setOpenGroupKeys] = useState(() => (currentGroupKey ? [currentGroupKey] : []));

    useEffect(() => {
        if (!currentGroupKey) return;
        setOpenGroupKeys(keys => (keys.includes(currentGroupKey) ? keys : [...keys, currentGroupKey]));
    }, [currentGroupKey]);

    const toggleGroup = groupKey => setOpenGroupKeys(keys => (keys.includes(groupKey) ? keys.filter(key => key !== groupKey) : [...keys, groupKey]));

    return (
        <aside className={`sticky top-0 flex h-screen w-[240px] flex-none flex-col border-r-[0.667px] ${borderColorClassName} ${surfaceClassName}`}>
            <div className="flex flex-none items-start pt-[20.92px] pl-[16.52px]">
                <Img className="h-[41.026px] w-[40px] flex-none" src="/images/owner-nav/logo.svg" width={40} height={41} alt="PROT"/>
                <p className="mt-[8.08px] ml-[8.48px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                    <span className={`font-extrabold ${primaryTextClassName}`}>PROT</span>
                    <span className={`font-semibold ${secondaryTextClassName}`}>관리자</span>
                </p>
            </div>

            <nav aria-label="관리자 메뉴" className="mt-[40px] flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[16px] pb-[24px]">
                {admin === undefined && !isAdminError && <AdminSideNavSkeleton/>}
                {admin !== undefined && getAdminMenuGroups(admin.role).map(group => {
                    const isOpen = openGroupKeys.includes(group.key);
                    const isCurrent = group.key === currentGroupKey;
                    const groupTextClassName = isCurrent ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]' : primaryTextClassName;
                    return (
                        <div key={group.key}>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => toggleGroup(group.key)}
                                className={`${menuRowClassName} h-[40px] cursor-pointer pr-[10px] pl-[12px] text-left ${isOpen ? 'font-bold' : 'font-semibold'} ${groupTextClassName}`}
                            >
                                <AdminNavIcon name={group.icon}/>
                                <span className="min-w-0 truncate">{group.label}</span>
                                <span className={`ml-auto ${tertiaryTextClassName}`}><AdminNavIcon name={isOpen ? 'chevronUp' : 'chevronDown'} className="size-[16px]"/></span>
                            </button>
                            {isOpen && (
                                <div className="mt-[2px] mb-[6px] flex flex-col gap-[2px]">
                                    {group.items.map(item => {
                                        const isSelected = isPathUnder(pathname, item.href);
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                aria-current={isSelected ? 'page' : undefined}
                                                className={`${menuRowClassName} h-[36px] pr-[12px] pl-[43px] ${isSelected
                                                    ? 'bg-[var(--prot-color-brand-primary-alpha-4)] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]'
                                                    : `font-medium ${secondaryTextClassName}`}`}
                                            >
                                                <span className="min-w-0 truncate">{item.label}</span>
                                                {item.countUrl && <AdminMenuCount countUrl={item.countUrl} countLabel={item.countLabel} isSelected={isSelected}/>}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
}
