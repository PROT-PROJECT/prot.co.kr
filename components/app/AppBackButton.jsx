'use client';

import {useRef} from "react";
import Toast, {toastDurationMs, useToast} from "@/components/app/Toast";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import {AUTH_GUARDS} from "@/lib/util/constants";
import {closeTopOverlay, confirmLeave} from "@/lib/util/overlayStack";
import {hasBackHistory, isPathUnder} from "@/lib/util/utils";

// 안드로이드 기기 뒤로가기 버튼 처리 (Capacitor App 플러그인의 backButton). 회원앱, 트레이너앱 레이아웃이 그린다
// 1. 열린 바텀시트, 가운데 모달, 펼친 메뉴가 있으면 맨 위의 것을 닫는다 (overlayStack). 버튼으로만 끝나는 화면은 그 버튼과 같은 동작을 한다
// 2. 없으면 이전 화면으로 간다. 저장하지 않은 수정이 있는 화면이면 먼저 나갈지 묻는다 (useLeaveConfirm. 묻는 창이 떠 있는 동안 누르면 1 에서 그 창을 닫는다)
// 3. 홈이거나 이전 화면이 없으면 '한 번 더 누르면 앱이 종료돼요' 를 띄우고, 그 안내가 보이는 동안 한 번 더 누르면 앱을 종료한다
//    나갈지는 안내를 띄우기 전에 물었으니 안내가 보이는 동안 누르면 다시 묻지 않는다
//    홈은 방문 기록이 남아 있어도 첫 화면으로 본다. 로그인하고 오면 로그인 첫 화면이나 카카오 페이지가 기록에 남아, 뒤로 가면 홈이 다시 열리기만 한다
//    앞 기록이 다른 사이트(카카오, Apple 인증 화면, 결제창)뿐이면 거기로 되돌아가지 않는다 (hasBackHistory 는 이 사이트의 기록만 센다)
//    로그인 첫 화면이면 위처럼 종료를 안내하고, 그 밖의 화면은 홈으로 간다. 로그인하지 않았으면 proxy 가 로그인 첫 화면으로 보낸다
// 리스너가 없으면 App 플러그인은 웹뷰 기록이 있을 때만 뒤로 가고 없으면 아무것도 하지 않는다(@capacitor/app 8 AppPlugin.java). 리스너를 걸면 이 기본 동작이 꺼지므로 셋 모두 여기서 한다
// 앱 안에서만 동작한다. 플러그인이 없는 예전 앱 빌드에서는 리스너를 걸지 않아 기본 동작대로 둔다 (useAppPluginListener)
export default function AppBackButton() {
    const exitToast = useToast();
    // 앱 종료 안내를 띄운 시각. 이 안내가 보이는 동안 한 번 더 누르면 종료한다
    const exitRequestedAtRef = useRef(0);

    useAppPluginListener('backButton', ({canGoBack}, App) => {
        if (closeTopOverlay()) return;

        const {pathname} = window.location;
        const {api, trainer} = AUTH_GUARDS;
        const isHome = [api.homePath, trainer.homePath].includes(pathname);
        const hasPreviousScreen = canGoBack && !isHome && (hasBackHistory() || ![api.loginPath, trainer.loginPath].includes(pathname));

        if (!hasPreviousScreen && Date.now() - exitRequestedAtRef.current < toastDurationMs) {
            App.exitApp();
            return;
        }

        confirmLeave().then(isConfirmed => {
            if (!isConfirmed) return;

            if (hasPreviousScreen) {
                if (hasBackHistory()) window.history.back();
                else window.location.replace((isPathUnder(pathname, '/trainer') ? trainer : api).homePath);
                return;
            }
            exitRequestedAtRef.current = Date.now();
            exitToast.show('한 번 더 누르면 앱이 종료돼요');
        });
    });

    // 탭바 위에 띄운다 (루틴 진행의 기록 알림과 같은 높이)
    return <Toast toast={exitToast} hasCheckIcon={false} className="bottom-[calc(102.571px+env(safe-area-inset-bottom))]"/>;
}
