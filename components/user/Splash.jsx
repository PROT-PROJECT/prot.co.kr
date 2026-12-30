'use client';

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import Img from "@/components/Img";
import useAuth from "@/hooks/useAuth";
import {APP_NETWORK_RETRY_EVENT, APP_PUSH_OPEN_EVENT, AUTH_GUARDS} from "@/lib/util/constants";
import {hideSplashScreen} from "@/lib/util/splashScreen";
import {getSignedInPath} from "@/lib/util/utils";

// 회원앱 스플래쉬. Figma 스플래쉬(1:4869), 다크(31:21470) 390x844 기준
// 첫 화면(/, 온보딩)이 저장된 회원 토큰이 있을 때만 온보딩 위에 덮는다. 내 정보(GET /api/users/me)로 갈 화면을 정하는 동안만 보인다 (01 스플래쉬)
//   센터를 고른 회원은 홈, 고르지 않은 회원은 센터 선택으로 간다. 401 이면 스플래쉬를 걷어 아래의 온보딩을 보여 준다
//   Figma 의 AFTER_TIMEOUT(0.4초)는 넣지 않는다. 정해진 시간 대신 내 정보와 다음 화면을 받는 동안만 보여 준다
// 내 정보를 받는 동안 갈 화면을 미리 받아(prefetch) 둔다. 화면 이동은 다음 화면을 다 받을 때까지 스플래쉬를 그대로 두고 넘어간다
//   갈 화면은 지난번에 저장해 둔 내 정보(redux-persist)로 짐작한다. 센터가 없던 회원은 센터 선택, 있던 회원과 저장한 정보가 없는 회원은 홈이다
// 받은 내 정보는 refreshUser 가 저장해 두어서, 다음 화면의 CenterGuard 가 다시 부르지 않는다
//   prefetch 는 next dev 에서는 동작하지 않고 빌드한 서버에서만 동작한다
// 401 은 axios 가 토큰을 지우고 세션 만료 모달을 띄우는데, 스플래쉬는 온보딩을 보여 줘야 해서 모달도 로그인 이동도 하지 않게 한다 (skipRedirect)
// 기기 뒤로가기로 첫 화면에 돌아와 다시 넘어가는 일이 없게 이동 기록을 쌓지 않고 바꿔 넣는다(replace)
// 앱이 꺼져 있을 때 푸시를 눌러 앱이 열리면 푸시가 연 화면으로 가므로, 그 뒤 내 정보가 와도 홈으로 옮기지 않는다 (APP_PUSH_OPEN_EVENT, AppPushNotifications)
// 앱에서는 앱을 켤 때 뜬 네이티브 스플래시(lib/util/splashScreen)가 이 스플래쉬를 덮고 있다. 레이아웃(AppSplashScreen)은 이 화면에서 닫지 않고 여기서 닫는다
//   갈 화면으로 옮겨 이 스플래쉬가 내려갈 때(푸시가 연 화면으로 옮길 때도 같다), 내 정보를 받지 못하고 이 화면에 남을 때(401 온보딩, 네트워크오류 화면, 알림) 닫는다
//   404, 5xx 는 axios 가 다시시도 화면을 새로 열어서 그 화면의 AppSplashScreen 이 닫는다. 여기서 닫으면 새 화면을 받는 동안 이 스플래쉬가 보인다
//   그래서 앱에서는 이 스플래쉬가 보이지 않고, 네이티브 스플래시가 최대 시간으로 먼저 닫혔을 때만 보인다. 브라우저에서는 지금처럼 이 스플래쉬가 보인다
// Figma 프레임에 상태바가 없고 화면 전체가 바탕색이라, 앱 레이아웃의 위 안전 영역까지 덮게 화면에 고정한다. 네트워크오류 화면(z-[100])보다는 아래에 둔다
// 로고는 화면 가운데보다 12px 위에 있다 (Figma top calc(50% - 12px)). 아래 여백 24px 로 가운데를 12px 올린다
// 밝은 시안과 다크 시안의 로고는 같은 그림이다. 밝은 시안은 로고 바탕(빨간 사각형)이 화면 바탕과 같은 색이라 P 만 보인다
export default function Splash() {
    const router = useRouter();
    const {user: storedUser, refreshUser} = useAuth();
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        let isCancelled = false;
        // 응답 없이 실패했으면 네트워크오류 화면의 [다시 시도] 때 다시 받는다
        let hasNoResponse = false;

        const cancelRedirect = () => {
            isCancelled = true;
        };
        window.addEventListener(APP_PUSH_OPEN_EVENT, cancelRedirect);

        router.prefetch(storedUser ? getSignedInPath(storedUser) : AUTH_GUARDS.api.homePath);

        // 401 밖의 실패(응답 없음, 5xx)는 axios 가 오류 화면으로 보내고 여기서 삼키지 않는다
        const load = () => {
            hasNoResponse = false;
            refreshUser({skipRedirect: true}).then(
                user => {
                    if (!isCancelled) router.replace(getSignedInPath(user));
                },
                error => {
                    hasNoResponse = error.response === undefined;
                    const isOpeningRetryPage = error.response !== undefined && (error.response.status === 404 || error.response.status >= 500);
                    if (!isOpeningRetryPage) hideSplashScreen();

                    if (error.response?.status !== 401) throw error;
                    if (!isCancelled) setIsVisible(false);
                },
            );
        };
        load();

        const retry = () => {
            if (hasNoResponse && !isCancelled) load();
        };
        window.addEventListener(APP_NETWORK_RETRY_EVENT, retry);

        return () => {
            isCancelled = true;
            window.removeEventListener(APP_PUSH_OPEN_EVENT, cancelRedirect);
            window.removeEventListener(APP_NETWORK_RETRY_EVENT, retry);
            hideSplashScreen();
        };
    // 화면을 열 때 한 번만 넘어간다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[50] mx-auto flex max-w-[var(--app-max-width)] items-center justify-center bg-[var(--prot-color-brand-primary)] pb-[24px] dark:bg-[var(--prot-dark-background-main)]">
            <Img className="h-[172.532px] w-[168.219px] flex-none" src="/images/user-entry/logo_splash.svg" width={168.219} height={172.532} alt="PROT" priority/>
        </div>
    );
}
