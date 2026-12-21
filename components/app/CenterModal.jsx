'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

export default function CenterModal({isOpen, onClose, closeOnDimClick = false, dimClassName, panelClassName, labelledBy, sidePaddingClassName = 'px-[24px]', children}) {
    const panelRef = useRef(null);
    useOverlayLock(isOpen, panelRef, onClose);

    return (
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div
                onClick={closeOnDimClick ? onClose : undefined}
                className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}
            />
            <div className={`pointer-events-none relative mx-auto flex h-full max-w-[var(--app-max-width)] items-center justify-center ${sidePaddingClassName}`}>
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={labelledBy}
                    tabIndex={-1}
                    className={`pointer-events-auto max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-top)-48px)] w-full overflow-y-auto overscroll-contain outline-none transition-opacity duration-300 ${panelClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
