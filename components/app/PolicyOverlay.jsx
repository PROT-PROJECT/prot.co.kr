'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";

export default function PolicyOverlay({Policy, label, onClose}) {
    const panelRef = useRef(null);
    useOverlayLock(true, panelRef, onClose);

    return (
        <div ref={panelRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className="fixed inset-0 z-50 mx-auto max-w-[var(--app-max-width)] overflow-y-auto overscroll-contain bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-left outline-none dark:bg-[var(--prot-dark-background-main)]">
            <Policy onClose={onClose}/>
        </div>
    );
}
