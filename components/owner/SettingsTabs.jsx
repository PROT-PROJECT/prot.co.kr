'use client';

import Link from "next/link";
import {hasNoBilling} from "@/components/owner/ownerBilling";
import {controlClassName, defaultControlClassName, selectedControlClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";

export default function SettingsTabs({tabs, selectedTab}) {
    const {data: center} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    const isPlaceholder = isCenterUsable === null;

    const visibleTabs = tabs.filter(tab => {
        if (tab.isBilling) return tab.key === selectedTab || (center !== undefined && !hasNoBilling(center.subscription));
        return isCenterUsable !== false;
    });

    return (
        <nav aria-label="설정 메뉴" className={`mt-[36.026px] flex flex-wrap gap-[8.017px] ${isPlaceholder ? 'invisible' : ''}`}>
            {visibleTabs.map(tab => {
                const isSelected = tab.key === selectedTab;
                return (
                    <Link
                        key={tab.key}
                        href={tab.href}
                        aria-current={isSelected ? 'page' : undefined}
                        className={`${controlClassName} ${isSelected ? selectedControlClassName : defaultControlClassName}`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}
