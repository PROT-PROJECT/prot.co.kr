'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import TitleNameplate from "@/components/user/TitleNameplate";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import {formatNumber} from "@/lib/util/utils";

const mypageCardClassName = 'flex h-[64px] items-center gap-[12px] rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const checkInCardClassName = 'flex h-[64px] items-center gap-[10px] overflow-hidden rounded-[20px] border border-[#ebe5e0] bg-[var(--prot-color-surface-default)] px-[16px] py-[8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const cardClassNames = {mypage: mypageCardClassName, checkIn: checkInCardClassName};

function ChevronRightIcon() {
    return <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>;
}

export default function GrowthShortcutCard({variant = 'mypage', className = ''}) {
    const {data: growth, isLoading, isError} = useGrowthQuery();
    const cardClassName = cardClassNames[variant];

    if (isError) return null;

    if (isLoading) {
        return (
            <div aria-busy="true" className={`${cardClassName} ${className}`}>
                <span className="flex flex-1 flex-col gap-[6px]">
                    <Skeleton className="h-[16px] w-[64px] rounded-[4px]"/>
                    <Skeleton className="h-[12px] w-[120px] rounded-[4px]"/>
                </span>
                {variant === 'checkIn' && <Skeleton className="h-[38px] w-[132px] flex-none rounded-[8px]"/>}
            </div>
        );
    }

    if (variant === 'checkIn') {
        return (
            <Link href="/mypage/growth" className={`cursor-pointer ${cardClassName} ${className}`}>
                <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                    <span className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">나의 성장</span>
                    <span className="truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`누적 ${formatNumber(growth.xp)} XP`}</span>
                </span>
                {growth.representative_title === null
                    ? <span className="flex-none font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${growth.earned_title_count}/${growth.title_count}개`}</span>
                    : <TitleNameplate title={growth.representative_title}/>}
                <ChevronRightIcon/>
            </Link>
        );
    }

    return (
        <Link href="/mypage/growth" className={`cursor-pointer ${cardClassName} ${className}`}>
            <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[19px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">나의 성장</span>
                <span className="truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[15px] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${formatNumber(growth.xp)} XP, 칭호 ${growth.earned_title_count}개 획득`}</span>
            </span>
            <ChevronRightIcon/>
        </Link>
    );
}
