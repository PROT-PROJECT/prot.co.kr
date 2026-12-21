import {useEffect} from "react";
import {pushOverlayClose} from "@/lib/util/overlayStack";

export default function useDismissOnOutside(isOpen, onClose, wrapperRef, buttonRef) {
    useEffect(() => {
        if (!isOpen) return;
        const closeOnOutside = event => {
            if (!wrapperRef.current.contains(event.target)) onClose();
        };
        const closeOnEscape = event => {
            if (event.key !== 'Escape') return;
            onClose();
            buttonRef.current.focus();
        };
        document.addEventListener('pointerdown', closeOnOutside);
        document.addEventListener('keydown', closeOnEscape);
        const removeOverlayClose = pushOverlayClose(onClose);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutside);
            document.removeEventListener('keydown', closeOnEscape);
            removeOverlayClose();
        };
    }, [isOpen, onClose, wrapperRef, buttonRef]);
}
