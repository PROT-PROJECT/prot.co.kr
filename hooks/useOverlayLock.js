import {useEffect, useRef} from "react";
import {pushOverlayClose} from "@/lib/util/overlayStack";

let openOverlayCount = 0;
let originalOverflow = '';

export default function useOverlayLock(isOpen, panelRef, onClose) {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;
        const rootElement = document.documentElement;
        const opener = document.activeElement;
        if (openOverlayCount === 0) originalOverflow = rootElement.style.overflow;
        openOverlayCount += 1;
        rootElement.style.overflow = 'hidden';
        panelRef.current.focus({preventScroll: true});
        const removeOverlayClose = pushOverlayClose(() => onCloseRef.current?.());
        return () => {
            removeOverlayClose();
            openOverlayCount -= 1;
            if (openOverlayCount === 0) rootElement.style.overflow = originalOverflow;
            opener.focus({preventScroll: true});
        };
    }, [isOpen, panelRef]);
}
