'use client';

import {useCallback, useId, useRef, useState} from "react";
import {tooltipClassName} from "@/components/app/commonClassNames";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";

export default function InfoTip({label, children, align = 'left', maxWidthClassName = 'max-w-[240px]', className = ''}) {
    const [isOpen, setIsOpen] = useState(false);
    const tooltipId = useId();
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const close = useCallback(() => setIsOpen(false), []);

    useDismissOnOutside(isOpen, close, wrapperRef, buttonRef);

    return (
        <span ref={wrapperRef} className={`relative inline-flex flex-none ${className}`}>
            <button ref={buttonRef} type="button" aria-label={label} aria-expanded={isOpen} aria-describedby={isOpen ? tooltipId : undefined} onClick={() => setIsOpen(open => !open)} className="flex size-[16px] cursor-pointer items-center justify-center text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <circle cx="7" cy="7" r="6.25" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M7 6.2V10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    <circle cx="7" cy="4.2" r="0.75" fill="currentColor"/>
                </svg>
            </button>
            {isOpen && (
                <span id={tooltipId} role="tooltip" className={`absolute top-[calc(100%+8px)] z-20 w-max font-medium break-keep ${maxWidthClassName} ${align === 'right' ? 'right-0' : 'left-0'} ${tooltipClassName}`}>
                    {children}
                </span>
            )}
        </span>
    );
}
