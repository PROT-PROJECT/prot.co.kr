'use client';

import {useEffect, useState} from "react";
import {usePathname} from "next/navigation";
import {AUTH_GUARDS, ONBOARDING_PATH} from "@/lib/util/constants";
import {getCookie} from "@/lib/util/cookieHelper";
import {hideSplashScreen} from "@/lib/util/splashScreen";

/*
 * 앱을 켤 때 뜬 네이티브 스플래시를 첫 화면을 그린 뒤 닫는다 (lib/util/splashScreen). 회원앱, 트레이너앱 레이아웃이 그린다
 * 레이아웃은 화면을 옮겨도 다시 그리지 않아서 앱을 켠 뒤 처음 그린 화면에서 한 번만 닫는다
 * 회원앱 첫 화면(/)에 저장된 회원 토큰이 있으면 웹 스플래쉬(Splash)가 내 정보로 갈 화면을 정하는 동안 네이티브 스플래시를 그대로 두고, Splash 가 닫는다
 *   첫 화면(app/(user)/page.jsx)이 Splash 를 그리는 조건(회원 토큰 쿠키가 있는지)과 같게 쿠키로 본다. 한쪽을 바꾸면 같이 바꾼다
 * 웹 브라우저와 플러그인이 없는 예전 앱 빌드에서는 아무것도 하지 않는다
 */
export default function AppSplashScreen() {
    const pathname = usePathname();

    // 처음 그린 화면이 Splash 가 덮는 회원앱 첫 화면인지. 앱을 켰을 때 한 번만 본다
    const [isHeldBySplash] = useState(() => pathname === ONBOARDING_PATH && getCookie(AUTH_GUARDS.api.tokenCookie) !== undefined);

    useEffect(() => {
        if (!isHeldBySplash) hideSplashScreen();
    }, [isHeldBySplash]);

    return null;
}
