'use client';

import {useRef} from "react";
import Toast, {toastDurationMs, useToast} from "@/components/app/Toast";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import {closeTopOverlay, confirmLeave} from "@/lib/util/overlayStack";

export default function AppBackButton() {
    const exitToast = useToast();
    const exitRequestedAtRef = useRef(0);

    useAppPluginListener('backButton', ({canGoBack}, App) => {
        if (closeTopOverlay()) return;

        if (!canGoBack && Date.now() - exitRequestedAtRef.current < toastDurationMs) {
            App.exitApp();
            return;
        }

        confirmLeave().then(isConfirmed => {
            if (!isConfirmed) return;

            if (canGoBack) {
                window.history.back();
                return;
            }
            exitRequestedAtRef.current = Date.now();
            exitToast.show('한 번 더 누르면 앱이 종료돼요');
        });
    });

    return <Toast toast={exitToast} hasCheckIcon={false} className="bottom-[calc(102.571px+env(safe-area-inset-bottom))]"/>;
}
