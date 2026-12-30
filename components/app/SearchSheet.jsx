'use client';

import {useId, useRef} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {splitByKeyword} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";

// 앱 검색 바텀시트의 틀과 부품. Figma 회원앱 트레이너 검색 프레임(1:8116), 다크(31:24315) 390x717.4 기준
// 회원앱 트레이너 이름 검색(components/user/TrainerSearchSheet)이 쓴다. 검색칸(SearchSheetBar)과 최근 검색은 두 앱의 소식 검색(components/app/NewsSearchPanel)도 같이 쓴다
// Figma 프로토타입: 아래에서 위로 들어온다(MOVE_IN, 0.3초, EASE_OUT). 닫을 때는 열 때 전환을 거꾸로 돌려 아래로 나간다(EASE_IN)
// 딤은 검정 45% 다. 손잡이와 그 주변 터치 영역, 취소가 닫는다(Figma CLOSE). 딤을 누르거나 아래로 끌어내리면 손잡이처럼 닫힌다 (BottomSheet)
// 지우기, 최근 검색 삭제, 모두 지우기는 Figma 연결이 없지만 이름대로 동작한다
// 좌표는 시트 위쪽, 목록은 시트 안 스크롤 영역(시트 y 86) 기준이다

// 입력을 멈추고 결과를 부르기까지 기다리는 시간(ms). 글자를 칠 때마다 부르지 않게 한다
export const SEARCH_DELAY = 300;

// 남겨 두는 최근 검색어 수. Figma 에 정해진 수가 없어 칩 3개보다 넉넉히 두고, 한 줄에 다 들어가지 않으면 다음 줄로 넘긴다
export const RECENT_KEYWORD_LIMIT = 10;

// 결과를 받기 전에 그리는 행 수 (Figma 결과 4행)
export const SEARCH_SKELETON_ROW_COUNT = 4;

const searchSectionTitleClassName ='font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 최근 검색어는 입력한 값이라 칩 폭을 고정하지 않는다. 글자는 테두리 안쪽 11.67px 에서 시작하고, ×(10px) 뒤는 8.69px 비운다
// Figma 칩 3개의 × 뒤 여백이 8.11, 8.69, 8.70px 로 달라서 두 칩에서 나온 값(8.69px)으로 맞췄다
const chipClassName = 'flex h-[28.67px] max-w-full items-center gap-[4px] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[8.69px] pl-[11.67px] font-semibold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 시트 틀. 검색 줄(searchBar) 아래를 안쪽에서 스크롤하고 children 에 최근 검색, 결과 묶음을 넣는다
// isOpen: 열림 여부, onClose: 손잡이, 딤, 끌어내리기, 기기 뒤로가기로 닫을 때
// title: 화면 읽기 프로그램용 제목 (Figma 에 보이는 제목이 없다)
export default function SearchSheet({isOpen, onClose, title, searchBar, children, heightClassName = 'h-[calc(717.4px+env(safe-area-inset-bottom))]'}) {
    const titleId = useId();

    return (
        // Figma 도 시트 높이를 고정하고 검색창 아래를 안쪽에서 스크롤한다
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={`flex ${heightClassName} flex-col rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[28px] pb-[env(safe-area-inset-bottom)] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none`}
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

// 검색칸과 취소 버튼 줄. 키보드의 검색(엔터)으로 onSubmit 을 부른다
// onKeywordChange: 입력한 글자로 부른다 (지우기는 빈 칸으로 부른다), label: 입력칸 이름 (화면 읽기 프로그램용)
// placeholder: 비어 있을 때 문구 (Figma 에 없어 트레이너 검색은 두지 않는다), maxLength: 그 목록 API 가 받는 검색어 길이
// isNeutral: 화면 안 검색칸(소식)은 시안대로 옅은 테두리, autoFocus: 열자마자 입력
export function SearchSheetBar({keyword, onKeywordChange, onSubmit, onCancel, label, placeholder, maxLength, isNeutral = false, autoFocus = false}) {
    const inputRef = useRef(null);

    // 지운 뒤 바로 다시 입력할 수 있게 입력칸으로 초점을 돌린다
    const clearKeyword = () => {
        onKeywordChange('');
        inputRef.current.focus();
    };

    return (
        <div className="flex flex-none items-start gap-[10.01px] pr-[19.2px] pl-[20px]">
            {/* PROT / Controls / Patterns (Kind=Search clear). 컴포넌트 세트에 이 종류는 Default 상태 하나뿐이라 테두리는 늘 강조색이다 */}
            <form role="search" onSubmit={onSubmit} className={`flex h-[46px] min-w-0 flex-1 items-center gap-[10px] rounded-[100px] border bg-[var(--prot-color-surface-default)] pr-[16.33px] pl-[16.34px] dark:bg-[var(--prot-dark-surface-elevated)] ${isNeutral ? 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]' : 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]'}`}>
                <Img className="flex-none" src="/images/app-search/icon_search_sheet.svg" width={18} height={18} alt=""/>
                {/* Figma 에 그려진 커서(강조색)는 입력 커서 색으로 둔다 */}
                <input
                    ref={inputRef}
                    type="search"
                    value={keyword}
                    onChange={(event) => onKeywordChange(event.target.value)}
                    aria-label={label}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    enterKeyHint="search"
                    autoFocus={autoFocus}
                    className="relative -top-[0.66px] h-[24px] min-w-0 flex-1 bg-transparent font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] text-[color:var(--prot-color-text-primary)] caret-[var(--prot-color-brand-primary)] outline-none placeholder:font-medium placeholder:text-[color:var(--prot-light-text-tertiary)] [&::-webkit-search-cancel-button]:appearance-none dark:text-[color:var(--prot-dark-text-primary)] dark:caret-[var(--prot-dark-brand-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]"
                />
                {/* 지울 글자가 있을 때만 보인다 */}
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

// 최근 검색 묶음. 최근 검색어를 모두 지우면 이 묶음을 숨기고 결과를 맨 위로 올린다
// onSelect: 칩의 검색어를 눌렀을 때 그 검색어로 부른다, onRemove: ×, onClearAll: 모두 지우기
export function RecentKeywordSection({keywords, onSelect, onRemove, onClearAll}) {
    if (keywords.length === 0) return null;

    const confirmClearAll = async () => {
        const isConfirmed = await showConfirm({
            title: '최근 검색을 모두 지울까요?',
            description: '검색 목록에 저장된 단어를 모두 지워요.\n지운 검색 기록은 복원할 수 없어요.',
            confirmLabel: '모두 지우기',
            cancelLabel: '취소',
        });
        if (isConfirmed) onClearAll();
    };

    return (
        <section>
            <div className="mt-[12.34px] flex items-start justify-between pr-[7.58px] pl-[20px]">
                <h3 className={`mt-[0.66px] ${searchSectionTitleClassName}`}>최근 검색</h3>
                <button type="button" onClick={confirmClearAll} className={`cursor-pointer font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>모두 지우기</button>
            </div>
            {/* 최근 검색어 개수는 입력한 만큼이라, 줄에 다 들어가지 않으면 다음 줄로 넘긴다 */}
            <ul className="mt-[7px] flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)] px-[20px]">
                {keywords.map(recentKeyword => (
                    <li key={recentKeyword} className={chipClassName}>
                        {/* Figma 에서 검색어가 × 보다 0.66px 위에 있다 */}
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

// 결과 묶음 제목과 그 아래 결과 자리. 최근 검색 묶음이 없으면 맨 위로 올라와 위 간격이 줄어든다
export function SearchResultSection({children}) {
    return (
        <section className="mt-[28px] first:mt-[13px]">
            <h3 className={`px-[20px] ${searchSectionTitleClassName}`}>결과</h3>
            {children}
        </section>
    );
}

// 글자에서 검색어와 맞는 부분만 강조한다. 대표 웹 머리줄 검색 결과 목록(OwnerHeaderSearch)도 같이 쓴다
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
