'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import OwnerHeaderSearch from "@/components/owner/OwnerHeaderSearch";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";

export default function OwnerTopBar() {
    const isCenterUsable = useOwnerCenterUsable();

    return (
        <header data-owner-top-bar className="sticky top-0 z-10 flex h-[64px] flex-none items-center justify-end border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[26.81px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {isCenterUsable && (
                <div className="flex w-[340px] items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <OwnerHeaderSearch/>
                    <Link
                        href="/owner/settings"
                        aria-label="설정"
                        className="flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-icon-button-cornerradius-10,10px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]"
                    >
                        <ThemeImg className="size-[20px] flex-none" src="/images/owner-nav/icon_settings.svg" darkSrc="/images/owner-nav/icon_settings_dark.svg" width={20} height={20} alt=""/>
                    </Link>
                </div>
            )}
        </header>
    );
}
