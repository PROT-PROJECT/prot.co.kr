'use client';

import {useRef, useState} from "react";
import DashboardConsultationCard from "@/components/owner/DashboardConsultationCard";
import DashboardInquiryCard from "@/components/owner/DashboardInquiryCard";

const tabs = [
    {key: 'inquiry', label: '헬스장 문의 내역'},
    {key: 'consultation', label: '회원 상담 신청 내역'},
];

const tabClassName = 'min-w-0 flex-none cursor-pointer truncate text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function DashboardRequestTabsCard() {
    const [activeTabKey, setActiveTabKey] = useState(tabs[0].key);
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
        <div role="tablist" aria-label="문의와 상담 신청" className="ml-[0.67px] flex min-w-0 gap-[8.68px]">
            {tabs.map(tab => {
                const isActive = tab.key === activeTabKey;
                return (
                    <button key={tab.key} ref={isActive ? focusChangedTab : undefined} type="button" role="tab" aria-selected={isActive} onClick={() => selectTab(tab.key)} className={`${tabClassName} ${isActive ? '' : 'opacity-25'}`}>
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );

    return activeTabKey === 'inquiry' ? <DashboardInquiryCard header={header}/> : <DashboardConsultationCard header={header}/>;
}
