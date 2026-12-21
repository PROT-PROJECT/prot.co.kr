'use client';

import {useEffect, useRef} from "react";
import {usePathname, useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useHydrated from "@/hooks/useHydrated";
import {AUTH_GUARDS, CENTER_OPTIONAL_PATHS, CENTER_SELECT_PATH, USER_CENTER_NOT_SELECTED_EVENT} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {isPathUnder} from "@/lib/util/utils";

const serverCenterCheckedPaths = ['/home'];

const isCenterRequiredPath = path => AUTH_GUARDS.api.protectedPaths.some(protectedPath => isPathUnder(path, protectedPath))
    && !CENTER_OPTIONAL_PATHS.some(optionalPath => isPathUnder(path, optionalPath));

export default function CenterGuard({children}) {
    const pathname = usePathname();
    const router = useRouter();
    const {user, isAuthenticated, refreshUser} = useAuth();
    const hydrated = useHydrated();
    const isCenterRequired = isCenterRequiredPath(pathname);
    const hasCenter = isAuthenticated && user.center_id !== null;
    const isStoredCenterMissing = isAuthenticated && user.center_id === null;
    const isRefreshingRef = useRef(false);
    const rejectedMessageRef = useRef(null);

    const checkCenter = () => {
        if (isRefreshingRef.current) return;
        isRefreshingRef.current = true;

        refreshUser()
            .then(refreshedUser => {
                const currentPath = location.pathname;

                if (refreshedUser.center_id === null && isCenterRequiredPath(currentPath)) {
                    router.replace(CENTER_SELECT_PATH);
                    return;
                }
                if (refreshedUser.center_id === null && isPathUnder(currentPath, CENTER_SELECT_PATH)) return;
                if (rejectedMessageRef.current !== null) showAlert({title: rejectedMessageRef.current});
            })
            .finally(() => {
                isRefreshingRef.current = false;
                rejectedMessageRef.current = null;
            });
    };

    useEffect(() => {
        if (isCenterRequired) checkCenter();
    }, []);

    useEffect(() => {
        if (!isCenterRequired || !isStoredCenterMissing) return;

        router.prefetch(CENTER_SELECT_PATH);
        checkCenter();
    }, [isCenterRequired, isStoredCenterMissing]);

    useEffect(() => {
        const handleCenterNotSelected = event => {
            if (!isAuthenticated) return;

            event.preventDefault();
            rejectedMessageRef.current = event.detail.message;
            checkCenter();
        };

        window.addEventListener(USER_CENTER_NOT_SELECTED_EVENT, handleCenterNotSelected);

        return () => window.removeEventListener(USER_CENTER_NOT_SELECTED_EVENT, handleCenterNotSelected);
    }, [isAuthenticated]);

    if (!isCenterRequired) return children;
    if (!hydrated && serverCenterCheckedPaths.some(path => isPathUnder(pathname, path))) return children;
    if (!hasCenter) return null;

    return children;
}
