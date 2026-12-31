'use client';

import Link from "next/link";
import {hasNoBilling} from "@/components/owner/ownerBilling";
import {controlClassName, defaultControlClassName, selectedControlClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";

// 설정 화면의 탭 줄 (SettingsHeader). 요금 결제 탭은 지금 센터에 따라 보이고 숨는다 (고객 답 12-14)
//   결제 없이 이용하고 이용요금도 등록되지 않은 센터는 요금 결제 탭을 그리지 않는다
//   이용요금을 결제하지 않아 이용할 수 없는 센터는 요금 결제 화면만 열 수 있어 요금 결제 탭만 그린다 (OwnerUsageGuard)
// 화면을 열고 지금 센터 정보를 처음 받는 동안에는 탭을 보이지 않는다. 받기 전에 보이면 이용할 수 없는 센터에서 다른 탭이 잠깐 보였다가 사라진다 (왼쪽 메뉴와 같다, useOwnerCenterUsable)
//   그동안 늘 있는 탭과 지금 화면의 탭으로 탭 줄 높이를 잡아둬서 받은 뒤에 아래 본문이 밀리지 않는다. 받으면 맨 뒤에 요금 결제 탭을 더한다

// tabs: 탭 {key, label, href(null 이면 누를 수 없음), isBilling: 요금 결제 탭인지, isAlwaysShown: 이용할 수 없는 센터에서도 보이는지}, selectedTab: 지금 화면의 탭 key
export default function SettingsTabs({tabs, selectedTab}) {
    const {data: center} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    // 탭 줄 자리만 잡아두고 보이지 않는지 (이용할 수 있는 센터인지 아직 모름)
    const isPlaceholder = isCenterUsable === null;

    const visibleTabs = tabs.filter(tab => {
        if (tab.isBilling) return tab.key === selectedTab || (center !== undefined && !hasNoBilling(center.subscription));
        return tab.isAlwaysShown || isCenterUsable !== false;
    });

    return (
        <nav aria-label="설정 메뉴" className={`mt-[36.026px] flex flex-wrap gap-[8.017px] ${isPlaceholder ? 'invisible' : ''}`}>
            {visibleTabs.map(tab => {
                const isSelected = tab.key === selectedTab;
                if (tab.href === null) {
                    return <span key={tab.key} aria-disabled="true" className={`${controlClassName} ${defaultControlClassName} cursor-default opacity-40`}>{tab.label}</span>;
                }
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
