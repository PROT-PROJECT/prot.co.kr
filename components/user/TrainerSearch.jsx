'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import TrainerSearchSheet from "@/components/user/TrainerSearchSheet";

// 트레이너 목록의 이름 검색창과 그 검색창이 띄우는 검색 바텀시트
// Figma 트레이너 전체 탐색(1:7887), 등록한 트레이너(1:8371) 화면의 검색창(PROT / Search, Kind=Search 1)이 검색(1:8116)을 띄운다
// 다크 시안은 테두리가 진하고 그림자가 없다
// 검색어는 목록 조건(주소의 word)이다. 검색한 이름이 있으면 이름 검색 대신 그 검색어를 입력 글자색으로 보여준다 (Figma 에 검색한 뒤의 모습이 없어 정한 것, 사용자 지시 11-27)

// form, setForm: 트레이너 목록 조건 (useQueryForm)
export default function TrainerSearch({form, setForm}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className="flex h-[48px] w-full cursor-pointer items-center gap-[10px] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[17.66px] pl-[17.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                {/* 검색어는 입력한 값이라 길면 한 줄로 말줄임한다 */}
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
