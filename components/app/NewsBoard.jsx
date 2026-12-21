'use client';

import useQueryForm from "@/hooks/useQueryForm";
import {FormatNoticeType, NoticeType} from "@/enums/types";

const tabs = [
    {key: '', label: '전체'},
    {key: NoticeType.NOTICE, label: FormatNoticeType[NoticeType.NOTICE]},
    {key: NoticeType.EVENT, label: FormatNoticeType[NoticeType.EVENT]},
];

export const newsLayouts = {
    user: {
        listClassName: 'h-[37px] pl-[32.5px]',
        tabClassNames: {'': 'w-[34px]', [NoticeType.NOTICE]: 'ml-[27px] w-[66px]', [NoticeType.EVENT]: 'ml-[7.19px] w-[66px]'},
        underlineClassName: '-bottom-[0.667px]',
        allBannerClassName: 'mt-[17px]',
        noticeListClassName: 'mt-[23px]',
        typeTabBannerClassName: 'mt-[24px]',
        showBannerIndicators: true,
    },
    trainer: {
        listClassName: 'mx-[20px] h-[37.33px] pl-[12px]',
        tabClassNames: {'': 'w-[37px]', [NoticeType.NOTICE]: 'ml-[25.39px] w-[66px]', [NoticeType.EVENT]: 'ml-[7.3px] w-[66px]'},
        underlineClassName: '-bottom-[1.01px]',
        allBannerClassName: 'mt-[16.67px]',
        noticeListClassName: 'mt-[22.67px]',
        typeTabBannerClassName: 'mt-[23.67px]',
        showBannerIndicators: false,
    },
};

export const allTabNoticeCount = 3;
export const allTabEventCount = 2;

const tabClassName = 'relative flex flex-none cursor-pointer justify-center pt-[10px] whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const selectedTabClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const otherTabClassName = 'font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export function useNewsTab() {
    const {form, setForm} = useQueryForm({type: ''});
    const selectedType = tabs.some(tab => tab.key === form.type) ? form.type : '';
    const selectTab = (type) => setForm({type});

    return {form, selectedType, selectTab};
}

export function NewsTabList({variant, selectedType, onSelectTab}) {
    const layout = newsLayouts[variant];

    return (
        <div role="tablist" className={`flex border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)] ${layout.listClassName}`}>
            {tabs.map(tab => {
                const isSelected = tab.key === selectedType;
                return (
                    <button key={tab.key} type="button" role="tab" aria-selected={isSelected} onClick={() => onSelectTab(tab.key)} className={`${tabClassName} ${layout.tabClassNames[tab.key]} ${isSelected ? selectedTabClassName : otherTabClassName}`}>
                        {tab.label}
                        {isSelected && <span className={`absolute inset-x-0 h-[2px] rounded-[2px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] ${layout.underlineClassName}`}/>}
                    </button>
                );
            })}
        </div>
    );
}
