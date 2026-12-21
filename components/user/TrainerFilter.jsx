'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import TrainerFilterSheet from "@/components/user/TrainerFilterSheet";

export default function TrainerFilter({form, setForm}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className="relative block size-[20px] flex-none cursor-pointer before:absolute before:-inset-x-[12px] before:-top-[12px] before:-bottom-[3px]">
                <ThemeImg src="/images/user-trainers/icon_filter.svg" darkSrc="/images/user-trainers/icon_filter_dark.svg" width={20} height={20} alt="필터"/>
            </button>
            <TrainerFilterSheet isOpen={isOpen} onClose={() => setIsOpen(false)} form={form} setForm={setForm}/>
        </>
    );
}
