'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import TrainerSearchSheet from "@/components/user/TrainerSearchSheet";

export default function TrainerSearch({form, setForm}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className="flex h-[48px] w-full cursor-pointer items-center gap-[10px] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[17.66px] pl-[17.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                {form.word ? (
                    <span className="relative -top-[0.67px] min-w-0 truncate font-medium text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{form.word}</span>
                ) : (
                    <span className="relative -top-[0.67px] font-medium whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">이름 검색</span>
                )}
            </button>
            <TrainerSearchSheet isOpen={isOpen} onClose={() => setIsOpen(false)} form={form} setForm={setForm}/>
        </>
    );
}
