'use client';

import {useId, useLayoutEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

export const selectGroupClassName = 'group/select';

export const selectChevronClassName = 'transition-[rotate] duration-150 group-has-[[aria-expanded=true]]/select:rotate-180';

const listGap = 4;
const viewportMargin = 8;
const listMaxHeight = 300;

const typeaheadResetTime = 500;

const listClassName = 'fixed inset-auto z-[100] m-0 hidden w-max max-w-[320px] flex-col gap-[2px] overflow-y-auto overscroll-contain rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[4px] shadow-[0px_8px_24px_rgba(23,23,23,0.1)] data-[open=true]:flex dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

const optionClassName = `flex h-[36px] flex-none cursor-pointer items-center gap-[8px] rounded-[6px] px-[10px] text-left whitespace-nowrap ${bodySmallClassName}`;

const selectedOptionClassName = 'bg-[var(--prot-color-brand-primary-alpha-8)] font-semibold text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

const activeOptionClassName = 'bg-[var(--prot-color-text-primary-alpha-7)] dark:bg-[var(--prot-dark-surface-selected)]';

const buttonBaseClassName = 'cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[rgba(245,67,54,0.4)] aria-expanded:outline-2 aria-expanded:outline-offset-2 aria-expanded:outline-solid aria-expanded:outline-[rgba(245,67,54,0.4)] disabled:cursor-default disabled:opacity-40';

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

const findOptionStartingWith = (options, typed, startIndex) => {
    const lowerTyped = typed.toLowerCase();
    for (let offset = 0; offset < options.length; offset += 1) {
        const index = (startIndex + offset) % options.length;
        if (options[index].label.toLowerCase().startsWith(lowerTyped)) return index;
    }
    return -1;
};

export default function OwnerSelect({id, label, isLabelHidden = false, value, options, emptyOptionLabel = null, onChange, isDisabled = false, align = 'start', className = '', children}) {
    const listId = useId();
    const buttonRef = useRef(null);
    const listRef = useRef(null);
    const typeaheadRef = useRef({text: '', time: 0});
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const allOptions = emptyOptionLabel === null ? options : [{value: '', label: emptyOptionLabel, isEmpty: true}, ...options];
    const selectedIndex = allOptions.findIndex(option => option.value === value);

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

        const activeOption = list.querySelector('[data-active="true"]');
        if (activeOption !== null) list.scrollTop = activeOption.offsetTop - (list.clientHeight - activeOption.offsetHeight) / 2;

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

    const moveActive = index => {
        setActiveIndex(index);
        const list = listRef.current;
        const option = list.children[index];
        if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop - 4;
        else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight + 4;
    };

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
                onKeyUp={event => event.key === ' ' && event.preventDefault()}
                className={`${buttonBaseClassName} ${className}`}
            >
                {children}
            </button>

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
