'use client';

import {useEffect, useState} from "react";
import {usePathname} from "next/navigation";
import {AUTH_GUARDS, ONBOARDING_PATH} from "@/lib/util/constants";
import {getCookie} from "@/lib/util/cookieHelper";
import {hideSplashScreen} from "@/lib/util/splashScreen";

export default function AppSplashScreen() {
    const pathname = usePathname();

    const [isHeldBySplash] = useState(() => pathname === ONBOARDING_PATH && getCookie(AUTH_GUARDS.api.tokenCookie) !== undefined);

    useEffect(() => {
        if (!isHeldBySplash) hideSplashScreen();
    }, [isHeldBySplash]);

    return null;
}
