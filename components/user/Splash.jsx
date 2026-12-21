'use client';

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import Img from "@/components/Img";
import useAuth from "@/hooks/useAuth";
import {APP_PUSH_OPEN_EVENT, AUTH_GUARDS} from "@/lib/util/constants";
import {hideSplashScreen} from "@/lib/util/splashScreen";
import {getSignedInPath} from "@/lib/util/utils";

export default function Splash() {
    const router = useRouter();
    const {user: storedUser, refreshUser} = useAuth();
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        let isCancelled = false;

        const cancelRedirect = () => {
            isCancelled = true;
        };
        window.addEventListener(APP_PUSH_OPEN_EVENT, cancelRedirect);

        router.prefetch(storedUser ? getSignedInPath(storedUser) : AUTH_GUARDS.api.homePath);

        refreshUser({skipRedirect: true}).then(
            user => {
                if (!isCancelled) router.replace(getSignedInPath(user));
            },
            error => {
                const isOpeningRetryPage = error.response !== undefined && (error.response.status === 404 || error.response.status >= 500);
                if (!isOpeningRetryPage) hideSplashScreen();

                if (error.response?.status !== 401) throw error;
                if (!isCancelled) setIsVisible(false);
            },
        );

        return () => {
            isCancelled = true;
            window.removeEventListener(APP_PUSH_OPEN_EVENT, cancelRedirect);
            hideSplashScreen();
        };
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[50] mx-auto flex max-w-[var(--app-max-width)] items-center justify-center bg-[var(--prot-color-brand-primary)] pb-[24px] dark:bg-[var(--prot-dark-background-main)]">
            <Img className="h-[172.532px] w-[168.219px] flex-none" src="/images/user-entry/logo_splash.svg" width={168.219} height={172.532} alt="PROT" priority/>
        </div>
    );
}
