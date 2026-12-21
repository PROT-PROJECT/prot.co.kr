'use client';

import {useId, useRef} from "react";
import ThemeImg from "@/components/ThemeImg";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {bodySmallClassName, labelSmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

export const rowMenuItemBaseClassName = 'cursor-pointer font-medium whitespace-nowrap';
const rowMenuItemTextClassName = `${rowMenuItemBaseClassName} ${primaryTextClassName}`;

export const rowMenuItemClassName = `${rowMenuItemTextClassName} ${bodySmallClassName}`;

export const rowMenuSmallItemClassName = `${rowMenuItemTextClassName} ${labelSmallClassName}`;

export const rowMenuDividerClassName = 'border-t-[0.5px] border-[var(--prot-color-text-primary-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

export const rowMenuPanelClassName = 'z-20 flex flex-col gap-[8px] rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11px] py-[5px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)]';

export default function OwnerRowMenu({buttonLabel, menuLabel, isOpen, onOpen, onClose, buttonClassName, menuClassName = '', children}) {
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const menuId = useId();
    useDismissOnOutside(isOpen, onClose, wrapperRef, buttonRef);

    const runAndClose = action => {
        onClose();
        buttonRef.current.focus();
        action();
    };

    return (
        <div ref={wrapperRef} className="relative flex-none">
            <button
                ref={buttonRef}
                type="button"
                aria-label={buttonLabel}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? menuId : undefined}
                onClick={isOpen ? onClose : onOpen}
                className={buttonClassName}
            >
                <ThemeImg className="size-[16px]" src="/images/owner-common/icon_more.svg" darkSrc="/images/owner-common/icon_more_dark.svg" width={16} height={16} alt=""/>
            </button>

            {isOpen && (
                <div
                    id={menuId}
                    role="menu"
                    aria-label={menuLabel}
                    className={`absolute top-[calc(100%+4px)] right-0 ${rowMenuPanelClassName} ${menuClassName}`}
                >
                    {children(runAndClose)}
                </div>
            )}
        </div>
    );
}
