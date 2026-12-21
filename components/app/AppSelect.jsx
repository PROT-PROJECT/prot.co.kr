'use client';

import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import Img from "@/components/Img";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";

export function AppSelectLayer() {
    return <div data-app-select-layer=""/>;
}

const panelClassName = 'rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[29px] pb-[calc(24px+env(safe-area-inset-bottom))] drop-shadow-[0px_-10px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

const titleClassName = 'px-[22px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const listClassName = 'relative mt-[14px] flex max-h-[286px] flex-col gap-[4px] overflow-y-auto overscroll-contain px-[22px] scrollbar-hidden';

const optionClassName = 'flex h-[52px] w-full flex-none cursor-pointer items-center gap-[12px] rounded-[14px] px-[16px] text-left font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)]';

const selectedOptionClassName = 'bg-[var(--prot-color-surface-brand-subtle-alpha-53)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

const otherOptionClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function AppSelect({id, title, value, options, onChange, isDisabled = false, className = '', children}) {
    const titleId = useId();
    const buttonRef = useRef(null);
    const listRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [hasOpened, setHasOpened] = useState(false);
    const [portalTarget, setPortalTarget] = useState(null);

    const selectedOption = options.find(option => option.value === value);

    useEffect(() => {
        setPortalTarget(document.querySelector('[data-app-select-layer]') ?? document.body);
    }, []);

    useLayoutEffect(() => {
        if (!isOpen) return;
        const list = listRef.current;
        const selectedElement = list.querySelector('[aria-selected="true"]');
        list.scrollTop = selectedElement === null ? 0 : selectedElement.offsetTop - (list.clientHeight - selectedElement.offsetHeight) / 2;
    }, [isOpen]);

    const open = () => {
        setHasOpened(true);
        setIsOpen(true);
    };

    const close = () => setIsOpen(false);

    const choose = option => {
        if (option.value !== value) onChange(option.value);
        close();
    };

    return (
        <>
            <button
                ref={buttonRef}
                id={id}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-label={selectedOption === undefined ? title : `${title} ${selectedOption.label}`}
                disabled={isDisabled}
                onClick={open}
                className={`cursor-pointer disabled:cursor-default ${className}`}
            >
                {children}
            </button>

            {portalTarget !== null && createPortal(
                <BottomSheet isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}>
                    <SheetHandle onClose={close}/>
                    <h2 id={titleId} className={titleClassName}>{title}</h2>
                    <div ref={listRef} role="listbox" aria-labelledby={titleId} className={listClassName}>
                        {hasOpened && options.map(option => {
                            const isSelected = option.value === value;

                            return (
                                <button key={String(option.value)} type="button" role="option" aria-selected={isSelected} onClick={() => choose(option)} className={`${optionClassName} ${isSelected ? selectedOptionClassName : otherOptionClassName}`}>
                                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                    {isSelected && (
                                        <span className="flex size-[22px] flex-none items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                            <Img className="size-[14px]" src="/images/app-common/icon_option_check.svg" width={14} height={14} alt=""/>
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </BottomSheet>,
                portalTarget,
            )}
        </>
    );
}
