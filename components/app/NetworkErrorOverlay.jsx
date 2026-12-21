'use client';

import {useEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import NetworkErrorNotice from "@/components/app/NetworkErrorNotice";
import useGoBack from "@/hooks/useGoBack";
import useOverlayLock from "@/hooks/useOverlayLock";
import {APP_NETWORK_ERROR_EVENT} from "@/lib/util/constants";

export default function NetworkErrorOverlay({homePath = '/home'}) {
    const [isOpen, setIsOpen] = useState(false);
    const panelRef = useRef(null);
    const pathname = usePathname();
    const goBack = useGoBack(homePath);

    useOverlayLock(isOpen, panelRef, goBack);

    useEffect(() => {
        const open = () => setIsOpen(true);
        window.addEventListener(APP_NETWORK_ERROR_EVENT, open);
        return () => window.removeEventListener(APP_NETWORK_ERROR_EVENT, open);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    if (!isOpen) return null;

    return (
        <div ref={panelRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-label="인터넷 연결이 끊겼어요" className="fixed inset-0 z-[100] mx-auto max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none dark:bg-[var(--prot-dark-background-main)]">
            <NetworkErrorNotice homePath={homePath}/>
        </div>
    );
}
