'use client';

import {useEffect, useState} from "react";
import {persistor} from "@/app/store";
import {SessionExpiredModal} from "@/components/app/ExceptionModals";
import {APP_SESSION_EXPIRED_EVENT} from "@/lib/util/constants";

export default function SessionExpiredOverlay() {
    const [loginUrl, setLoginUrl] = useState(null);

    useEffect(() => {
        const open = (event) => setLoginUrl(currentLoginUrl => currentLoginUrl ?? event.detail.loginUrl);
        window.addEventListener(APP_SESSION_EXPIRED_EVENT, open);
        return () => window.removeEventListener(APP_SESSION_EXPIRED_EVENT, open);
    }, []);

    const goToLogin = () => {
        persistor.flush().then(() => {
            location.replace(loginUrl);
        });
    };

    return <SessionExpiredModal isOpen={loginUrl !== null} onLogin={goToLogin}/>;
}
