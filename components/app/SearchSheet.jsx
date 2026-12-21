'use client';

import {useId, useRef} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {splitByKeyword} from "@/lib/util/utils";

export const SEARCH_DELAY = 300;

export const RECENT_KEYWORD_LIMIT = 10;

export const SEARCH_SKELETON_ROW_COUNT = 4;

const searchSectionTitleClassName ='font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const chipClassName = 'flex h-[28.67px] max-w-full items-center gap-[4px] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[8.69px] pl-[11.67px] font-semibold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export default function SearchSheet({isOpen, onClose, title, searchBar, children}) {
    const titleId = useId();

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex h-[calc(717.4px+env(safe-area-inset-bottom))] flex-col rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[28px] pb-[env(safe-area-inset-bottom)] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <h2 id={titleId} className="sr-only">{title}</h2>

            <SheetHandle onClose={onClose}/>

            {searchBar}

            <div className="mt-[12px] min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {children}
            </div>
        </BottomSheet>
    );
}

export function SearchSheetBar({keyword, onKeywordChange, onSubmit, onCancel, label, placeholder, maxLength}) {
    const inputRef = useRef(null);

    const clearKeyword = () => {
        onKeywordChange('');
        inputRef.current.focus();
    };

    return (
        <div className="flex flex-none items-start gap-[10.01px] pr-[19.2px] pl-[20px]">
            <form role="search" onSubmit={onSubmit} className="flex h-[46px] min-w-0 flex-1 items-center gap-[10px] rounded-[100px] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] pr-[16.33px] pl-[16.34px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <Img className="flex-none" src="/images/app-search/icon_search_sheet.svg" width={18} height={18} alt=""/>
                <input
                    ref={inputRef}
                    type="search"
                    value={keyword}
                    onChange={(event) => onKeywordChange(event.target.value)}
                    aria-label={label}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    enterKeyHint="search"
                    className="relative -top-[0.66px] h-[24px] min-w-0 flex-1 bg-transparent font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] text-[color:var(--prot-color-text-primary)] caret-[var(--prot-color-brand-primary)] outline-none placeholder:font-medium placeholder:text-[color:var(--prot-light-text-tertiary)] [&::-webkit-search-cancel-button]:appearance-none dark:text-[color:var(--prot-dark-text-primary)] dark:caret-[var(--prot-dark-brand-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]"
                />
                {keyword && (
                    <button type="button" onClick={clearKeyword} aria-label="검색어 지우기" className="relative flex size-[18px] flex-none cursor-pointer before:absolute before:-inset-y-[13px] before:-left-[8px] before:-right-[13px] items-center justify-center rounded-[18px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
                        <ThemeImg className="flex-none" src="/images/app-search/icon_clear.svg" darkSrc="/images/app-search/icon_clear_dark.svg" width={9} height={9} alt=""/>
                    </button>
                )}
            </form>
            <button type="button" onClick={onCancel} className={`relative mt-[12.67px] flex-none cursor-pointer font-semibold whitespace-nowrap touch-target ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>취소</button>
        </div>
    );
}

export function RecentKeywordSection({keywords, onSelect, onRemove, onClearAll}) {
    if (keywords.length === 0) return null;

    return (
        <section>
            <div className="mt-[12.34px] flex items-start justify-between pr-[7.58px] pl-[20px]">
                <h3 className={`mt-[0.66px] ${searchSectionTitleClassName}`}>최근 검색</h3>
                <button type="button" onClick={onClearAll} className={`cursor-pointer font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>모두 지우기</button>
            </div>
            <ul className="mt-[7px] flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)] px-[20px]">
                {keywords.map(recentKeyword => (
                    <li key={recentKeyword} className={chipClassName}>
                        <button type="button" onClick={() => onSelect(recentKeyword)} className="relative -top-[0.66px] min-w-0 cursor-pointer text-left before:absolute before:-inset-y-[7px] before:-left-[11px] before:-right-[2px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                            <span className="block truncate">{recentKeyword}</span>
                        </button>
                        <button type="button" onClick={() => onRemove(recentKeyword)} aria-label={`${recentKeyword} 삭제`} className="relative w-[10px] flex-none cursor-pointer text-left before:absolute before:-inset-y-[7px] before:-left-[2px] before:-right-[11px] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">×</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function SearchResultSection({children}) {
    return (
        <section className="mt-[28px] first:mt-[13px]">
            <h3 className={`px-[20px] ${searchSectionTitleClassName}`}>결과</h3>
            {children}
        </section>
    );
}

export function KeywordHighlight({text, keyword}) {
    const textParts = splitByKeyword(text, keyword);

    return (
        <>
            {textParts.before}
            {textParts.match && <span className="text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">{textParts.match}</span>}
            {textParts.after}
        </>
    );
}
