'use client';

import {useRef, useState} from "react";
import DashboardConsultationCard from "@/components/owner/DashboardConsultationCard";
import DashboardInquiryCard from "@/components/owner/DashboardInquiryCard";
import {primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

/*
 * 대시보드(1:88) 헬스장 문의 내역, 회원 상담 신청 내역 카드. Figma 수정본은 두 카드를 하나로 합치고 제목 두 개를 탭으로 둔다 (1:225, 852:17856)
 * 고른 탭 제목은 진한 글자에 빨간 밑줄, 고르지 않은 탭 제목은 옅은 글자다 (Figma 20 / 대시보드). Figma 에 탭끼리의 연결은 없지만 문구와 모양이 탭이라 눌러 바꾼다
 * 탭은 카드 안 바꾸기라 주소에 두지 않는다 (칩과 같다). 처음에는 문의 탭이다
 * 칩, 행, 확인 버튼, 모두 보기는 탭마다 예전 두 카드 그대로다 (DashboardInquiryCard, DashboardConsultationCard)
 *   탭을 바꾸면 카드가 새로 그려져서, 키보드로 탭을 바꿨을 때 초점이 사라지지 않게 새로 그린 탭 제목에 초점을 옮긴다
 */

const tabs = [
    {key: 'inquiry', label: '헬스장 문의 내역'},
    {key: 'consultation', label: '회원 상담 신청 내역'},
];

const tabClassName = 'min-w-0 flex-none cursor-pointer truncate border-b-2 pb-[4px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold';
const activeTabClassName = `border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] ${primaryTextClassName}`;
const inactiveTabClassName = `border-transparent ${secondaryTextClassName}`;

export default function DashboardRequestTabsCard() {
    const [activeTabKey, setActiveTabKey] = useState(tabs[0].key);
    // 탭을 눌러 바꾼 직후인지. 새로 그린 고른 탭 제목에 초점을 옮긴 뒤 비운다 (처음 그릴 때는 옮기지 않는다)
    const isTabChangedRef = useRef(false);

    const selectTab = (tabKey) => {
        if (tabKey === activeTabKey) return;
        isTabChangedRef.current = true;
        setActiveTabKey(tabKey);
    };

    const focusChangedTab = (element) => {
        if (element === null || !isTabChangedRef.current) return;
        isTabChangedRef.current = false;
        element.focus();
    };

    const header = (
        <div role="tablist" aria-label="문의와 상담 신청" className="ml-[0.67px] flex min-w-0 gap-[24px]">
            {tabs.map(tab => {
                const isActive = tab.key === activeTabKey;
                return (
                    <button key={tab.key} ref={isActive ? focusChangedTab : undefined} type="button" role="tab" aria-selected={isActive} onClick={() => selectTab(tab.key)} className={`${tabClassName} ${isActive ? activeTabClassName : inactiveTabClassName}`}>
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );

    return activeTabKey === 'inquiry' ? <DashboardInquiryCard header={header}/> : <DashboardConsultationCard header={header}/>;
}
