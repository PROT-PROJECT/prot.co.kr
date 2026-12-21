'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import NewsSearchSheet from "@/components/app/NewsSearchSheet";
import useQueryForm from "@/hooks/useQueryForm";

export default function NewsSearch({variant, className, enabled = true}) {
    const {form, setForm} = useQueryForm({search_word: ''});
    const [isOpen, setIsOpen] = useState(form.search_word !== '');

    return (
        <>
            <NewsSearchButton className={className} isOpen={isOpen} onClick={() => setIsOpen(true)}/>
            <NewsSearchSheet variant={variant} isOpen={isOpen} onClose={() => setIsOpen(false)} form={form} setForm={setForm} enabled={enabled}/>
        </>
    );
}

export function NewsSearchButton({className, isOpen = false, onClick}) {
    return (
        <button type="button" aria-label="검색" aria-haspopup="dialog" aria-expanded={isOpen} onClick={onClick} className={`relative size-[20px] flex-none cursor-pointer touch-target ${className}`}>
            <ThemeImg className="absolute top-[2.5px] left-[2.5px]" src="/images/user-news/icon_search_circle.svg" darkSrc="/images/user-news/icon_search_circle_dark.svg" width={13.3333} height={13.3333} alt=""/>
            <ThemeImg className="absolute top-[12.917px] left-[12.917px]" src="/images/user-news/icon_search_handle.svg" darkSrc="/images/user-news/icon_search_handle_dark.svg" width={4.58333} height={4.58333} alt=""/>
        </button>
    );
}
