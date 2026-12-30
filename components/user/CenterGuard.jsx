'use client';

import {useEffect, useRef} from "react";
import {usePathname, useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useHydrated from "@/hooks/useHydrated";
import {AUTH_GUARDS, CENTER_OPTIONAL_PATHS, CENTER_SELECT_PATH, APP_NETWORK_RETRY_EVENT, USER_CENTER_NOT_SELECTED_EVENT} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {isPathUnder} from "@/lib/util/utils";

// 서버가 내 정보(GET /api/users/me)로 지금 센터를 확인한 뒤 서버에서 그리는 화면 (회원 홈 SSR, app/(user)/home/page.jsx)
// 하이드레이션 전에는 저장된 내 정보를 읽을 수 없어 다른 화면은 그리지 않지만, 이 화면은 그린다. 서버가 확인하지 못한 홈은 하이드레이션 뒤에 그려진다 (HydratedOnly)
const serverCenterCheckedPaths = ['/home'];

// 지금 센터가 있어야 하는 회원앱 로그인 화면인지 (센터 없이 여는 화면 CENTER_OPTIONAL_PATHS 는 뺀다)
const isCenterRequiredPath = path => AUTH_GUARDS.api.protectedPaths.some(protectedPath => isPathUnder(path, protectedPath))
    && !CENTER_OPTIONAL_PATHS.some(optionalPath => isPathUnder(path, optionalPath));

// 회원앱 로그인 화면 중 지금 센터가 있어야 하는 화면을 지킨다. 센터를 고르지 않은 회원이 주소나 기록으로 들어오면 센터 선택으로 바꿔 보낸다(replace)
// 로그인했는지는 proxy 가 토큰 쿠키로 보지만, 센터는 쿠키에 없어서 여기서 저장된 내 정보(useAuth 의 user)로 본다
// 회원 API 대부분이 지금 센터가 없으면 403 '선택한 헬스장이 없습니다.' 로 거절해서, 센터를 확인한 뒤에 화면을 그린다
//   저장된 내 정보에 센터가 있으면 바로 그리고, 없으면 내 정보(GET /api/users/me)를 새로 받아 확인한다. 받은 값에도 없으면 센터 선택으로 보낸다
//   그래서 센터가 있어야 하는 화면은 저장된 내 정보와 지금 센터가 늘 있다고 보고 그린다
// 처음 연 화면이 센터가 있어야 하는 화면이면 저장된 내 정보를 서버 값으로 한 번 맞춘다 (미리써봄 (mypage) 레이아웃의 refreshUser 와 같다)
//   첫 화면(/)에서 들어오면 스플래쉬가 이미 맞춰서 다시 부르지 않는다
// 저장된 내 정보에 센터가 없으면 센터 선택으로 갈 가능성이 높아, 내 정보를 받는 동안 센터 선택을 미리 받아(prefetch) 둔다
// 다니던 헬스장의 PROT 이용이 끝나면(센터가 프로티에 내는 이용요금, 고객 답 12-14) 서버가 내 정보의 center_id 를 비워 센터 선택으로 가고, 그 화면이 이유를 알린다 (UnavailableCenterNotice)
//   저장된 내 정보에 그 헬스장이 남아 있으면 화면을 먼저 그려서 회원 API 가 '선택한 헬스장이 없습니다.' 로 거절된다
//   axiosInstance 가 그 거절을 알림 대신 이벤트(USER_CENTER_NOT_SELECTED_EVENT)로 보내면, 내 정보를 다시 받아 센터 선택으로 보낸다. 센터 선택 화면과 알림이 겹치지 않는다
// 로그아웃, 탈퇴, 401 로 저장된 내 정보를 지운 뒤에는 내 정보를 부르지 않고 화면도 그리지 않는다. 화면 이동은 logout 과 axios 의 401 처리가 맡는다
//   토큰이 지워진 뒤 내 정보를 부르면 401 로 세션 만료 모달이 떠 logout 이 가려던 화면(탈퇴 뒤 온보딩)과 겹친다
// 지운 센터, 대표가 지운 명부 행은 내 정보의 center_id 로 알 수 없어 막지 못한다 (정해야할것 연동-35). 그때 거절된 문구는 내 정보를 다시 받은 뒤 알림으로 띄운다
export default function CenterGuard({children}) {
    const pathname = usePathname();
    const router = useRouter();
    const {user, isAuthenticated, refreshUser} = useAuth();
    const hydrated = useHydrated();
    const isCenterRequired = isCenterRequiredPath(pathname);
    // 하이드레이션 전에는 서버와 같게 저장된 내 정보가 없다고 본다 (isAuthenticated)
    const hasCenter = isAuthenticated && user.center_id !== null;
    const isStoredCenterMissing = isAuthenticated && user.center_id === null;
    // 내 정보를 받는 중인지. 같은 요청을 겹쳐 부르지 않는다
    const isRefreshingRef = useRef(false);
    // 지금 센터가 없다고 거절된 회원 API 의 문구 (USER_CENTER_NOT_SELECTED_EVENT). 내 정보를 다시 받은 뒤 알릴지 정한다
    const rejectedMessageRef = useRef(null);
    // 내 정보를 받지 못했는지. 네트워크오류 화면의 [다시 시도] 때 다시 받는다
    const hasFailedRef = useRef(false);

    // 401 밖의 실패(응답 없음, 5xx)는 axios 가 오류 화면으로 보내고 여기서 삼키지 않는다. 401 은 axios 가 세션 만료 모달을 띄운다
    // 받는 동안 다른 화면으로 옮겼을 수 있어서 센터 선택으로 보낼지는 받은 뒤의 화면으로 정한다
    const checkCenter = () => {
        if (isRefreshingRef.current) return;
        isRefreshingRef.current = true;
        hasFailedRef.current = false;

        refreshUser()
            .then(refreshedUser => {
                const currentPath = location.pathname;

                if (refreshedUser.center_id === null && isCenterRequiredPath(currentPath)) {
                    router.replace(CENTER_SELECT_PATH);
                    return;
                }
                // 센터 선택 화면은 그 화면이 센터가 없는 이유를 알려서 알림을 띄우지 않는다
                if (refreshedUser.center_id === null && isPathUnder(currentPath, CENTER_SELECT_PATH)) return;
                // 센터가 남아 있거나(대표가 명부를 지운 경우) 센터 없이 여는 다른 화면이면 거절 문구를 그대로 알린다
                if (rejectedMessageRef.current !== null) showAlert({title: rejectedMessageRef.current});
            })
            .catch(error => {
                hasFailedRef.current = true;
                throw error;
            })
            .finally(() => {
                isRefreshingRef.current = false;
                rejectedMessageRef.current = null;
            });
    };

    useEffect(() => {
        if (isCenterRequired) checkCenter();
    // 화면을 처음 열 때 한 번만 맞춘다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!isCenterRequired || !isStoredCenterMissing) return;

        router.prefetch(CENTER_SELECT_PATH);
        checkCenter();
    // 센터가 있어야 하는 화면에 들어왔거나 저장된 내 정보에서 센터가 빠졌을 때만 다시 확인한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCenterRequired, isStoredCenterMissing]);

    // 회원 API 가 지금 센터가 없다고 거절하면 axiosInstance 가 알림 대신 보내는 이벤트 (sendToCenterGuard). 받으면 내 정보를 다시 받는다
    // 내 정보를 받는 중에 들어온 거절은 그 결과로 같이 정해서 내 정보를 다시 부르지 않는다. 받은 뒤에 들어온 거절은 내 정보를 한 번 더 받는다 (같은 알림은 DialogHost 가 겹쳐 띄우지 않는다)
    useEffect(() => {
        const handleCenterNotSelected = event => {
            // 로그아웃, 탈퇴로 저장된 내 정보를 지운 뒤 늦게 온 거절은 받지 않아서 axiosInstance 가 알림으로 띄운다 (내 정보를 부르면 401 로 세션 만료 모달이 뜬다)
            if (!isAuthenticated) return;

            event.preventDefault();
            rejectedMessageRef.current = event.detail.message;
            checkCenter();
        };

        window.addEventListener(USER_CENTER_NOT_SELECTED_EVENT, handleCenterNotSelected);

        return () => window.removeEventListener(USER_CENTER_NOT_SELECTED_EVENT, handleCenterNotSelected);
    // checkCenter 는 그릴 때마다 새로 만들지만 ref, router, refreshUser 만 써서 이때 만든 것을 불러도 같다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    useEffect(() => {
        const retry = () => {
            if (hasFailedRef.current && isAuthenticated) checkCenter();
        };
        window.addEventListener(APP_NETWORK_RETRY_EVENT, retry);
        return () => window.removeEventListener(APP_NETWORK_RETRY_EVENT, retry);
    });

    if (!isCenterRequired) return children;
    if (!hydrated && serverCenterCheckedPaths.some(path => isPathUnder(pathname, path))) return children;
    // 하이드레이션 전, 내 정보를 새로 받아 센터를 확인하는 동안, 센터 선택으로 넘어가는 동안, 로그아웃 뒤 다른 화면으로 넘어가는 동안은 그리지 않는다
    if (!hasCenter) return null;

    return children;
}
