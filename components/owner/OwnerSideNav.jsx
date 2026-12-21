'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import OwnerGymSwitchMenu from "@/components/owner/OwnerGymSwitchMenu";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";
import {formatNumber} from "@/lib/util/utils";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

const menuItems = [
    {key: 'dashboard', label: '대시보드', href: OWNER_DASHBOARD_PATH, paths: [OWNER_DASHBOARD_PATH, '/owner/consultations'], icon: 'nav_home'},
    {key: 'users', label: '회원 관리', href: '/owner/users', paths: ['/owner/users'], icon: 'nav_users', countKey: 'users_count'},
    {key: 'trainers', label: '트레이너 관리', href: '/owner/trainers', paths: ['/owner/trainers'], icon: 'nav_trainers', countKey: 'trainers_count'},
    {key: 'notices', label: '공지/이벤트', href: '/owner/notices', paths: ['/owner/notices'], icon: 'nav_notices'},
    {key: 'payments', label: '결제 내역', href: '/owner/payments', paths: ['/owner/payments'], icon: 'nav_payments'},
    {key: 'points', label: '포인트/쿠폰', href: '/owner/points', paths: ['/owner/points'], icon: 'nav_payments'},
];

const iconPath = '/images/owner-nav';

const itemClassName = 'flex h-[40px] items-center gap-[11px] rounded-[10px] px-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const countBadgeClassName = 'ml-auto flex h-[17.33px] items-center rounded-[6px]';

const defaultCountBadgeClassName = 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const selectedCountBadgeClassName = 'bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function OwnerSideNav() {
    const pathname = usePathname();
    const {data: center, isPending, isError} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    const selectedKey = menuItems.find(item => item.paths.some(path => pathname.startsWith(path)))?.key;

    return (
        <aside className="sticky top-0 flex h-screen w-[240px] flex-none flex-col overflow-y-auto border-r-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <div className="flex flex-none items-start pt-[20.92px] pl-[16.52px]">
                <Img className="h-[41.026px] w-[40px] flex-none" src={`${iconPath}/logo.svg`} width={40} height={41} alt="PROT"/>
                <p className="mt-[8.08px] ml-[8.48px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                    <span className="font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                    <span className="font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">Admin</span>
                </p>
            </div>

            {isCenterUsable && (
                <nav className="mx-[16px] mt-[95.38px] flex flex-none flex-col gap-[6px]">
                    {menuItems.map(item => {
                        const isSelected = item.key === selectedKey;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                aria-current={isSelected ? 'page' : undefined}
                                className={isSelected
                                    ? `${itemClassName} bg-[var(--prot-color-brand-primary-alpha-4)] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`
                                    : `${itemClassName} font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}
                            >
                                {isSelected
                                    ? <Img className="size-[20px] flex-none" src={`${iconPath}/${item.icon}_selected.svg`} width={20} height={20} alt=""/>
                                    : <ThemeImg className="size-[20px] flex-none" src={`${iconPath}/${item.icon}.svg`} darkSrc={`${iconPath}/${item.icon}_dark.svg`} width={20} height={20} alt=""/>}
                                <span className="whitespace-nowrap">{item.label}</span>
                                {item.countKey && isPending && <Skeleton className={`${countBadgeClassName} w-[30px]`}/>}
                                {item.countKey && center !== undefined && !isError && (
                                    <span className={`${countBadgeClassName} px-[7.295px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-bold ${isSelected ? selectedCountBadgeClassName : defaultCountBadgeClassName}`}>
                                        {formatNumber(center[item.countKey])}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            )}

            <div className="mt-auto flex-none pt-[24px]">
                <OwnerGymSwitchMenu/>
            </div>
        </aside>
    );
}
