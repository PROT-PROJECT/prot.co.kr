'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {getAdminMainMenu, getAdminMenuGroups, isAdminMenuItemOf} from "@/components/admin/adminRoles";
import {borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAdminMe from "@/hooks/useAdminMe";
import useAuth from "@/hooks/useAuth";
import {FormatAdminRole} from "@/enums/types";
import axiosInstance from "@/lib/util/axiosInstance";
import {ADMIN_MENU_GROUPS} from "@/lib/util/constants";
import {formatNumber, isPathUnder} from "@/lib/util/utils";

export const adminMenuCountQueryKey = 'adminMenuCount';

const menuRowClassName = 'flex w-full items-center gap-[11px] rounded-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] whitespace-nowrap';
const selectedRowClassName = 'bg-[var(--prot-color-surface-brand-subtle)] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[#ff8075]';

const countBadgeClassName = 'ml-auto flex h-[17.33px] flex-none items-center rounded-[6px]';

const isInGroups = pathname => ADMIN_MENU_GROUPS.some(group => group.items.some(item => isPathUnder(pathname, item.href)));

function AdminMenuCount({countUrl, countLabel}) {
    const countQuery = useQuery({
        queryKey: [adminMenuCountQueryKey, countUrl],
        queryFn: async () => {
            const response = await axiosInstance.get(countUrl, {params: {per_page: 1}});
            return response.data.meta.total;
        },
    });

    // 이름을 붙인 배지(신고 N)는 처리할 것이 있을 때만 보인다
    if (countLabel && !countQuery.data) return null;
    if (countQuery.isLoading) return <Skeleton className={`${countBadgeClassName} w-[30px]`}/>;
    if (countQuery.isError) return null;

    return (
        <span className={`${countBadgeClassName} bg-[var(--prot-color-surface-canvas)] px-[7.295px] font-bold dark:bg-[var(--prot-dark-admin-fill)] ${captionClassName} ${secondaryTextClassName}`}>
            {countLabel && `${countLabel} `}{formatNumber(countQuery.data)}
        </span>
    );
}

// 맨 아래 계정 상자. 누르면 이름, 역할, 로그아웃이 위로 열린다
function AdminAccountBox({admin}) {
    // 관리자 정보를 못 받아도 로그아웃할 수 있어야 한다
    const {logout} = useAuth('admin');
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative flex-none px-[16px] pb-[28px]">
            {isOpen && (
                <div className={`absolute right-[16px] bottom-full left-[16px] mb-[6px] rounded-[12px] border p-[6px] shadow-[0px_8px_24px_rgba(23,23,23,0.12)] ${borderColorClassName} ${surfaceClassName}`}>
                    {admin && <p className={`truncate px-[10px] py-[8px] ${captionClassName} ${secondaryTextClassName}`}>{admin.name} ({FormatAdminRole[admin.role]})</p>}
                    <button type="button" onClick={() => logout()} className={`${menuRowClassName} h-[36px] cursor-pointer px-[10px] font-semibold ${primaryTextClassName}`}>
                        <AdminNavIcon name="logout" className="size-[16px]"/>
                        로그아웃
                    </button>
                </div>
            )}
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(open => !open)}
                className={`${menuRowClassName} h-[52px] cursor-pointer justify-between bg-[var(--prot-color-supporting-f7f7f7)] px-[16px] font-bold dark:bg-[var(--prot-dark-admin-fill)] ${primaryTextClassName}`}
            >
                본사 관리자
                <AdminNavIcon name={isOpen ? 'chevronUp' : 'chevronDown'} className="size-[16px]"/>
            </button>
        </div>
    );
}

export default function AdminSideNav() {
    const pathname = usePathname();
    const {data: admin, isError: isAdminError} = useAdminMe();
    const [isDataOpen, setIsDataOpen] = useState(() => isInGroups(pathname));

    useEffect(() => {
        if (isInGroups(pathname)) setIsDataOpen(true);
    }, [pathname]);

    const groups = admin === undefined ? [] : getAdminMenuGroups(admin.role);

    return (
        <aside className={`sticky top-0 flex h-screen w-[240px] flex-none flex-col border-r-[0.667px] ${borderColorClassName} ${surfaceClassName}`}>
            <div className="flex flex-none items-center gap-[8px] pt-[21px] pl-[16px]">
                <Img className="h-[41px] w-[40px] flex-none" src="/images/owner-nav/logo.svg" width={40} height={41} alt=""/>
                <p className={`text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap ${primaryTextClassName}`}>
                    <span className="font-extrabold">PROT</span> <span className={`font-semibold ${secondaryTextClassName}`}>본사</span>
                </p>
            </div>

            <nav aria-label="관리자 메뉴" className="mt-[82px] flex min-h-0 flex-1 flex-col gap-[4px] overflow-y-auto px-[16px] pb-[16px]">
                {admin === undefined && !isAdminError && Array.from({length: 6}, (_, index) => <Skeleton key={index} className="h-[40px] flex-none rounded-[12px]"/>)}
                {admin !== undefined && getAdminMainMenu(admin.role).map(item => {
                    const isSelected = isAdminMenuItemOf(item, pathname);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isSelected ? 'page' : undefined}
                            className={`${menuRowClassName} h-[40px] flex-none px-[12px] ${isSelected ? selectedRowClassName : `font-semibold ${primaryTextClassName}`}`}
                        >
                            <AdminNavIcon name={item.icon}/>
                            <span className="min-w-0 truncate">{item.label}</span>
                            {item.countUrl && <AdminMenuCount countUrl={item.countUrl} countLabel={item.countLabel}/>}
                        </Link>
                    );
                })}

                {groups.length > 0 && (
                    <div className={`mt-[12px] flex-none border-t pt-[12px] ${borderColorClassName}`}>
                        <button type="button" aria-expanded={isDataOpen} onClick={() => setIsDataOpen(open => !open)} className={`${menuRowClassName} h-[40px] cursor-pointer px-[12px] font-semibold ${secondaryTextClassName}`}>
                            <AdminNavIcon name="database"/>
                            데이터 관리
                            <AdminNavIcon name={isDataOpen ? 'chevronUp' : 'chevronDown'} className="ml-auto size-[16px]"/>
                        </button>
                        {isDataOpen && groups.map(group => (
                            <div key={group.key} className="mt-[8px] flex flex-col gap-[2px]">
                                <p className={`px-[12px] font-bold ${captionClassName} ${tertiaryTextClassName}`}>{group.label}</p>
                                {group.items.map(item => {
                                    const isSelected = isPathUnder(pathname, item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            aria-current={isSelected ? 'page' : undefined}
                                            className={`${menuRowClassName} h-[36px] pr-[12px] pl-[43px] ${isSelected ? selectedRowClassName : `font-medium ${secondaryTextClassName}`}`}
                                        >
                                            <span className="min-w-0 truncate">{item.label}</span>
                                            {item.countUrl && <AdminMenuCount countUrl={item.countUrl} countLabel={item.countLabel}/>}
                                        </Link>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                )}
            </nav>

            <AdminAccountBox admin={admin}/>
        </aside>
    );
}
