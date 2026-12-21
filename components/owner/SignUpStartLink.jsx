'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {authButtonLabelClassName} from "@/components/owner/authClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {OWNER_BILLING_PATH, OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

export default function SignUpStartLink() {
    const {data: center, isPending} = useOwnerCenterQuery();

    if (isPending) return <div aria-busy="true"><Skeleton className="h-[48px] rounded-[10px]"/></div>;

    const isUnusable = center !== undefined && center.is_usable === 0;

    return (
        <Link href={isUnusable ? OWNER_BILLING_PATH : OWNER_DASHBOARD_PATH} replace className={`flex h-[48px] min-w-0 items-center justify-center gap-[12px] rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[16px] font-bold ${authButtonLabelClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
            <ThemeImg className="size-[14px] flex-none" src="/images/owner-auth/icon_arrow.svg" darkSrc="/images/owner-auth/icon_arrow_dark.svg" width={14} height={14} alt=""/>
            {isUnusable ? '요금 결제로 이동' : '대시보드로 이동'}
        </Link>
    );
}
