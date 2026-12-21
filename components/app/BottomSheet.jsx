'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import useSwipeToClose from "@/hooks/useSwipeToClose";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

export default function BottomSheet({isOpen, onClose, dimClassName, panelClassName, labelledBy, children}) {
    const panelRef = useRef(null);
    const dimRef = useRef(null);
    useOverlayLock(isOpen, panelRef, onClose);
    useSwipeToClose(isOpen, onClose, panelRef, dimRef);

    return (
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div ref={dimRef} onClick={onClose} className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}/>
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                tabIndex={-1}
                className={`absolute inset-x-0 bottom-0 mx-auto max-h-[calc(100dvh-env(safe-area-inset-top)-48px)] max-w-[var(--app-max-width)] outline-none transition-[translate] duration-300 ${panelClassName} ${isOpen ? `translate-y-0 ${openEasingClassName}` : `translate-y-full ${closeEasingClassName}`}`}
            >
                {children}
            </div>
        </div>
    );
}
