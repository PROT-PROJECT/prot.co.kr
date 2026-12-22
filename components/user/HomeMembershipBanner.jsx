'use client';

import Link from "next/link";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";

export default function HomeMembershipBanner({className}) {
    const {data: membership, isLoading} = useCurrentMembershipQuery({skipAlert: true});

    if (isLoading) return <div aria-busy="true" className={`h-[52px] ${className}`}/>;

    if (!membership || membership.is_active !== 1) return null;

    return (
        <Link href="/mypage/membership" className={`flex items-center justify-between gap-[12px] rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <span className="min-w-0 truncate font-semibold text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{membership.name}</span>
            <span className="flex-none font-extrabold text-[length:var(--prot-titlesmall-fontsize)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{membership.remaining_days}일 남음</span>
        </Link>
    );
}
