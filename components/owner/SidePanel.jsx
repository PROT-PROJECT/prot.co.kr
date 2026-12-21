'use client';

import {useEffect, useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

export default function SidePanel({isOpen, onClose, closeOnDimClick = false, dimClassName, panelClassName, labelledBy, resetScrollOnOpen = false, children}) {
    const panelRef = useRef(null);
    useOverlayLock(isOpen, panelRef);

    useEffect(() => {
        if (isOpen && resetScrollOnOpen) panelRef.current.scrollTop = 0;
    }, [isOpen, resetScrollOnOpen]);

    return (
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div onClick={closeOnDimClick ? onClose : undefined} className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}/>
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                tabIndex={-1}
                className={`absolute top-0 right-0 h-full max-w-full overflow-y-auto overscroll-contain outline-none transition-[translate] duration-300 ${panelClassName} ${isOpen ? `translate-x-0 ${openEasingClassName}` : `translate-x-full ${closeEasingClassName}`}`}
            >
                {children}
            </div>
        </div>
    );
}
