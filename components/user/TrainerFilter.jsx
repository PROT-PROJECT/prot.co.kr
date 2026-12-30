'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import TrainerFilterSheet from "@/components/user/TrainerFilterSheet";

// 트레이너 목록의 필터 아이콘 버튼과 그 버튼이 띄우는 검색필터 바텀시트
// Figma 트레이너 전체 탐색(1:7887), 등록한 트레이너(1:8371) 화면의 필터 아이콘이 검색필터(1:8069)를 띄운다

// form, setForm: 트레이너 목록 조건 (useQueryForm), isButtonHidden: 빈 화면에서 버튼만 숨긴다 (열려 있는 시트는 남는다)
export default function TrainerFilter({form, setForm, isButtonHidden = false}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={isButtonHidden ? 'hidden' : 'relative block size-[20px] flex-none cursor-pointer before:absolute before:-inset-x-[12px] before:-top-[12px] before:-bottom-[3px]'}>
                <ThemeImg src="/images/user-trainers/icon_filter.svg" darkSrc="/images/user-trainers/icon_filter_dark.svg" width={20} height={20} alt="필터"/>
            </button>
            <TrainerFilterSheet isOpen={isOpen} onClose={() => setIsOpen(false)} form={form} setForm={setForm}/>
        </>
    );
}
