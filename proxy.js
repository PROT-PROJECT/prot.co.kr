import { NextResponse, userAgent } from "next/server";
import { DeviceOs } from "@/enums/types";
import { APP_INSTALL_CENTER_PARAM, APP_INSTALL_PATH, AUTH_GUARDS } from "@/lib/util/constants";
import { getInstallCenterId, getUserAppStoreUrl } from "@/lib/util/appInstall";

// pathname 이 prefix 자체이거나 그 아래 경로인지 (/admin 은 /admin, /admin/examples 와 맞고 /administrator 와는 맞지 않는다)
const matchesPrefix = (pathname, prefix) => pathname === prefix || pathname.startsWith(prefix + '/');

const DEVICE_OS_BY_USER_AGENT_OS = {
    Android: DeviceOs.ANDROID,
    iOS: DeviceOs.IOS,
};

const recordInstallClick = (centerId, deviceOs) => fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/app-install-clicks`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    body: JSON.stringify({center_id: centerId, device_os: deviceOs}),
}).then(response => {
    if (!response.ok) console.error(`설치 안내 링크 클릭을 남기지 못했습니다 (${response.status})`);
}).catch(error => console.error('설치 안내 링크 클릭을 남기지 못했습니다.', error));

export function proxy(request, event) {
    const {pathname, search} = request.nextUrl;
    if (
        pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|otf|json)$/)
    ) {
        return NextResponse.next();
    }
    if (pathname === APP_INSTALL_PATH) {
        const {os, isBot} = userAgent(request);
        const deviceOs = DEVICE_OS_BY_USER_AGENT_OS[os.name] ?? DeviceOs.OTHER;
        const centerId = getInstallCenterId(request.nextUrl.searchParams.get(APP_INSTALL_CENTER_PARAM));
        if (!isBot && request.method === 'GET') event.waitUntil(recordInstallClick(centerId, deviceOs));
        if (deviceOs !== DeviceOs.OTHER) return NextResponse.redirect(getUserAppStoreUrl(deviceOs, centerId));
    }
    // 이 경로를 지키는 가드. 로그인 화면은 보호 경로 안에 있어도 열어 둔다 (/admin/login)
    const guard = Object.values(AUTH_GUARDS).find(guard =>
        guard.protectedPaths.some(protectedPath => matchesPrefix(pathname, protectedPath))
        && !matchesPrefix(pathname, guard.loginPath)
    );
    if (guard && !request.cookies.get(guard.tokenCookie)) {
        // redirect 값은 인코딩해서 싣는다. 그대로 붙이면 쿼리가 둘 이상인 주소는 & 뒤가 로그인 화면의 다른 파라미터로 읽혀, 로그인 후 돌아갈 주소에서 빠진다
        const pathnameWithParams = pathname + search;
        return NextResponse.redirect(
            new URL(`${guard.loginPath}?redirect=${encodeURIComponent(pathnameWithParams)}`, request.url)
        );
    }
    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
