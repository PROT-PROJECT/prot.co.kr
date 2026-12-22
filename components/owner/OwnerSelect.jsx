'use client';

import {useId, useLayoutEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

/*
 * 대표 웹, 관리자 웹의 고르는 칸 (브라우저 기본 select 대신 쓴다)
 * 펼친 목록은 Figma 에 시안이 없어 대표 웹 기간 목록, 행 ⋯ 메뉴와 같은 상자(PROT / Menu)에 그림자를 더해 그린다 (사용자 지시 12-10, 시안 확인 후 '시안대로 진행')
 *   고른 항목은 붉은 글자, 옅은 붉은 바탕, 체크이고 마우스를 올리거나 키보드로 옮긴 항목은 회색 바탕이다. 긴 이름은 말줄임하고 title 로 전체를 보여 준다
 * 칸 바로 아래 4px 에 펼치고, 아래 자리가 모자라고 위가 더 넓으면 칸 위로 펼친다. 폭은 칸 폭 이상 320px 이하, 높이는 300px 까지이고 넘치면 목록 안에서 스크롤한다
 * 목록은 popover 로 브라우저 맨 위 층(top layer)에 그려서 모달, 패널의 스크롤 영역에 잘리지 않는다. 자리는 열 때와 스크롤, 화면 크기가 바뀔 때 칸 위치로 다시 잡는다
 *   popover 가 없는 브라우저(Safari 17, Firefox 125 전)는 맨 위 층 없이 같은 자리(fixed)에 그린다
 * 열려 있는 동안 칸 둘레에 키보드 초점과 같은 붉은 테두리를 두고, 칸의 꺽쇠를 위로 돌린다 (시안)
 *   꺽쇠는 쓰는 쪽이 그리므로 칸과 꺽쇠를 감싼 요소에 selectGroupClassName, 꺽쇠에 selectChevronClassName 을 준다
 * 키보드: 닫혀 있을 때 위아래, Enter, Space 로 열고, 열려 있을 때 위아래, Home, End 로 옮기고 Enter, Space 로 고르며 Esc, Tab 으로 닫는다. 글자를 치면 그 글자로 시작하는 항목으로 옮긴다
 * 목록 바깥을 누르면 목록만 닫는다. 브라우저 기본 목록처럼 그 누르기가 아래 요소(패널 딤, 표의 행)까지 가지 않는다. 고르거나 Esc 로 닫으면 초점은 칸에 남는다
 *   바깥 누르기로 닫는 메뉴 훅(useDismissOnOutside)은 아래 요소의 누르기를 막지 않아서 쓰지 않는다
 */

// 칸과 꺽쇠를 감싼 요소 (꺽쇠가 칸 안에 있으면 칸 이름과 칸을 감싼 요소). 이름을 붙인 group 이라 바깥 group 과 섞이지 않는다
export const selectGroupClassName = 'group/select';

// 열려 있는 동안 꺽쇠를 위로 돌린다
export const selectChevronClassName = 'transition-[rotate] duration-150 group-has-[[aria-expanded=true]]/select:rotate-180';

// 칸과 목록 사이 간격, 목록이 화면 끝에 붙지 않게 남기는 여백, 목록 최대 높이 (px)
const listGap = 4;
const viewportMargin = 8;
const listMaxHeight = 300;

// 이 시간(ms) 안에 이어 친 글자는 한 단어로 찾는다
const typeaheadResetTime = 500;

// 열려 있을 때만 보인다 (data-open). 자리(top, left)와 폭, 높이는 열 때 계산해서 넣는다. z-index 는 popover 가 없는 브라우저에서만 쓰인다
const listClassName = 'fixed inset-auto z-[100] m-0 hidden w-max max-w-[320px] flex-col gap-[2px] overflow-y-auto overscroll-contain rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[4px] shadow-[0px_8px_24px_rgba(23,23,23,0.1)] data-[open=true]:flex dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

const optionClassName = `flex h-[36px] flex-none cursor-pointer items-center gap-[8px] rounded-[6px] px-[10px] text-left whitespace-nowrap ${bodySmallClassName}`;

const selectedOptionClassName = 'bg-[var(--prot-color-brand-primary-alpha-8)] font-semibold text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

const activeOptionClassName = 'bg-[var(--prot-color-text-primary-alpha-7)] dark:bg-[var(--prot-dark-surface-selected)]';

// 칸 버튼 공통. 모양(테두리, 높이, 글자)은 쓰는 쪽이 className 으로 준다. 키보드 초점과 열린 동안은 로그인 상태 유지 체크와 같은 브랜드 색 테두리다
// outline-none 이 테두리 모양 변수를 none 으로 두어서 outline-solid 를 같이 줘야 테두리가 보인다
const buttonBaseClassName = 'cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[rgba(245,67,54,0.4)] aria-expanded:outline-2 aria-expanded:outline-offset-2 aria-expanded:outline-solid aria-expanded:outline-[rgba(245,67,54,0.4)] disabled:cursor-default disabled:opacity-40';

// 바깥 누르기로 목록을 닫을 때, 그 누르기에 이어 오는 click 을 한 번 막는다. click 없이 끝난 누르기(끌기)였으면 다음 누르기에서 막기를 푼다
const blockNextClick = () => {
    const removeBlock = () => {
        window.removeEventListener('click', blockClick, true);
        window.removeEventListener('pointerdown', removeBlock, true);
    };
    const blockClick = event => {
        removeBlock();
        event.preventDefault();
        event.stopPropagation();
    };
    window.addEventListener('click', blockClick, true);
    window.addEventListener('pointerdown', removeBlock, true);
};

// typed 로 시작하는 항목을 startIndex 부터 돌아가며 찾는다. 없으면 -1
const findOptionStartingWith = (options, typed, startIndex) => {
    const lowerTyped = typed.toLowerCase();
    for (let offset = 0; offset < options.length; offset += 1) {
        const index = (startIndex + offset) % options.length;
        if (options[index].label.toLowerCase().startsWith(lowerTyped)) return index;
    }
    return -1;
};

// id: 칸 버튼 id (<label htmlFor> 로 칸 이름을 잇는다), label: 칸 이름 (목록 이름. isLabelHidden 이면 칸 버튼 이름도 된다)
// value: 고른 값, options: [{value, label}], emptyOptionLabel: 맨 위 빈 값('') 항목 글자 (null 이면 두지 않는다), onChange(value): 다른 값을 고를 때
// isDisabled: 누를 수 없음, align: 목록을 칸 왼쪽(start)과 오른쪽(end) 중 어디에 맞출지
// className: 칸 모양, children: 칸 안에 보일 내용 (고른 값 글자와 화살표)
export default function OwnerSelect({id, label, isLabelHidden = false, value, options, emptyOptionLabel = null, onChange, isDisabled = false, align = 'start', className = '', children}) {
    const listId = useId();
    const buttonRef = useRef(null);
    const listRef = useRef(null);
    const typeaheadRef = useRef({text: '', time: 0});
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const allOptions = emptyOptionLabel === null ? options : [{value: '', label: emptyOptionLabel, isEmpty: true}, ...options];
    const selectedIndex = allOptions.findIndex(option => option.value === value);

    // 열고 닫을 때 목록을 맨 위 층에 올리고 내리며, 칸 위치에 맞춰 놓는다
    useLayoutEffect(() => {
        if (!isOpen) return;
        const button = buttonRef.current;
        const list = listRef.current;
        const isPopoverSupported = typeof list.showPopover === 'function';
        if (isPopoverSupported) list.showPopover();

        const place = () => {
            const buttonRect = button.getBoundingClientRect();
            const spaceBelow = window.innerHeight - buttonRect.bottom - listGap - viewportMargin;
            const spaceAbove = buttonRect.top - listGap - viewportMargin;
            list.style.minWidth = `${buttonRect.width}px`;
            list.style.maxHeight = `${listMaxHeight}px`;
            const isAbove = list.offsetHeight > spaceBelow && spaceAbove > spaceBelow;
            list.style.maxHeight = `${Math.min(listMaxHeight, isAbove ? spaceAbove : spaceBelow)}px`;
            const preferredLeft = align === 'end' ? buttonRect.right - list.offsetWidth : buttonRect.left;
            const left = Math.max(viewportMargin, Math.min(preferredLeft, window.innerWidth - viewportMargin - list.offsetWidth));
            list.style.left = `${left}px`;
            list.style.top = `${isAbove ? buttonRect.top - listGap - list.offsetHeight : buttonRect.bottom + listGap}px`;
        };
        place();

        // 처음 가리킨 항목(고른 항목, 글자를 쳐서 열면 그 글자로 시작하는 항목)이 목록 가운데에 오게 연다
        const activeOption = list.querySelector('[data-active="true"]');
        if (activeOption !== null) list.scrollTop = activeOption.offsetTop - (list.clientHeight - activeOption.offsetHeight) / 2;

        // 목록 안 스크롤은 자리를 바꾸지 않는다
        const placeOnScroll = event => {
            if (event.target !== list) place();
        };
        const closeOnOutside = event => {
            if (button.contains(event.target) || list.contains(event.target)) return;
            setIsOpen(false);
            blockNextClick();
        };
        window.addEventListener('resize', place);
        document.addEventListener('scroll', placeOnScroll, true);
        document.addEventListener('pointerdown', closeOnOutside);
        return () => {
            window.removeEventListener('resize', place);
            document.removeEventListener('scroll', placeOnScroll, true);
            document.removeEventListener('pointerdown', closeOnOutside);
            if (isPopoverSupported && list.matches(':popover-open')) list.hidePopover();
        };
    }, [isOpen, align]);

    // 고를 항목이 없으면(목록을 받기 전) 열지 않는다
    const open = index => {
        if (allOptions.length === 0) return;
        setActiveIndex(index === -1 ? 0 : index);
        setIsOpen(true);
    };

    const choose = index => {
        setIsOpen(false);
        buttonRef.current.focus();
        if (allOptions[index].value !== value) onChange(allOptions[index].value);
    };

    // 키보드로 옮긴 항목이 목록 밖이면 보이는 곳까지 스크롤한다
    const moveActive = index => {
        setActiveIndex(index);
        const list = listRef.current;
        const option = list.children[index];
        if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop - 4;
        else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight + 4;
    };

    // 친 글자로 시작하는 항목 번호. 한 글자면 지금 항목 다음부터, 이어 친 글자면 지금 항목부터 찾는다
    const findTypeaheadIndex = key => {
        const now = Date.now();
        const typed = now - typeaheadRef.current.time < typeaheadResetTime ? typeaheadRef.current.text + key : key;
        typeaheadRef.current = {text: typed, time: now};
        const currentIndex = isOpen ? activeIndex : selectedIndex;
        return findOptionStartingWith(allOptions, typed, typed.length === 1 ? currentIndex + 1 : Math.max(currentIndex, 0));
    };

    const handleKeyDown = event => {
        const isPrintable = event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;

        if (!isOpen) {
            if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
                event.preventDefault();
                open(selectedIndex);
            } else if (isPrintable) {
                event.preventDefault();
                const index = findTypeaheadIndex(event.key);
                open(index === -1 ? selectedIndex : index);
            }
            return;
        }

        const lastIndex = allOptions.length - 1;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveActive(Math.min(activeIndex + 1, lastIndex));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveActive(Math.max(activeIndex - 1, 0));
        } else if (event.key === 'Home') {
            event.preventDefault();
            moveActive(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            moveActive(lastIndex);
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            choose(activeIndex);
        } else if (event.key === 'Escape') {
            // 목록만 닫고, 칸을 담은 패널, 메뉴의 Esc 닫기까지 가지 않게 한다
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
        } else if (event.key === 'Tab') {
            setIsOpen(false);
        } else if (isPrintable) {
            event.preventDefault();
            const index = findTypeaheadIndex(event.key);
            if (index !== -1) moveActive(index);
        }
    };

    return (
        <>
            <button
                ref={buttonRef}
                id={id}
                type="button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-activedescendant={isOpen ? `${listId}-${activeIndex}` : undefined}
                aria-label={isLabelHidden ? label : undefined}
                disabled={isDisabled}
                onClick={() => (isOpen ? setIsOpen(false) : open(selectedIndex))}
                onKeyDown={handleKeyDown}
                // Firefox 는 Space 를 뗄 때 버튼을 누르므로, keydown 에서 처리한 Space 가 다시 열고 닫지 않게 막는다
                onKeyUp={event => event.key === ' ' && event.preventDefault()}
                className={`${buttonBaseClassName} ${className}`}
            >
                {children}
            </button>

            {/* 항목을 눌러도 초점이 칸에 남게 누르기 전에 막는다 */}
            <div ref={listRef} id={listId} popover="manual" role="listbox" aria-label={label} data-open={isOpen} onMouseDown={event => event.preventDefault()} className={listClassName}>
                {isOpen && allOptions.map((option, index) => {
                    const isSelected = index === selectedIndex;
                    const stateClassName = isSelected ? selectedOptionClassName : `font-medium ${option.isEmpty ? secondaryTextClassName : primaryTextClassName} ${index === activeIndex ? activeOptionClassName : ''}`;

                    return (
                        <div
                            key={option.value}
                            id={`${listId}-${index}`}
                            role="option"
                            aria-selected={isSelected}
                            data-active={index === activeIndex}
                            title={option.label}
                            onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                            onClick={() => choose(index)}
                            className={`${optionClassName} ${stateClassName}`}
                        >
                            <span className="min-w-0 flex-1 truncate">{option.label}</span>
                            {isSelected && <Img className="size-[16px] flex-none" src="/images/owner-common/icon_option_check.svg" width={16} height={16} alt=""/>}
                        </div>
                    );
                })}
            </div>
        </>
    );
}
