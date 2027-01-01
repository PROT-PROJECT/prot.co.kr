'use client';

import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";
import {useDispatch, useSelector} from "react-redux";
import {actions} from "@/app/store";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import {GUARD_AUTH_API} from "@/lib/api/guardAuthApis";
import {AUTH_GUARDS, BACKGROUND_REQUEST_HANDLING_401_CONFIG} from "@/lib/util/constants";
import {getTokenPayload} from "@/lib/util/utils";

/*
 * 로그인 토큰 재발급 (정해야할것 01-D). 회원앱, 트레이너앱 레이아웃이 그린다
 * 토큰은 발급하고 30일 뒤 끝난다. 쓰는 사람이 30일마다 다시 로그인하지 않게, 쓰는 동안 새 30일 토큰을 받는다 (회원 POST /api/renew-token, 트레이너 POST /api/trainer/renew-token)
 *   30일 동안 쓰지 않은 사람은 토큰이 끝나 다시 로그인한다
 * 받는 때: 페이지를 열 때, 화면을 옮길 때, 앱이나 브라우저 탭으로 돌아올 때. 지금 토큰을 받은 지 하루가 지났을 때만 부른다
 *   앱 복귀는 App 플러그인(appStateChange, 앱에서만)과 visibilitychange(브라우저) 둘 다 듣는다. 둘이 같이 오면 받는 중인 요청이 있어 한 번만 부른다
 *   이미 만료된 토큰은 보내지 않는다. 화면의 요청이 401 로 세션 만료 모달을 띄우고, 회원앱 첫 화면(/)은 모달 없이 온보딩을 보여준다 (Splash)
 * 예전 토큰은 서버가 무효화하고 60초 동안만 더 받는다 (정해야할것 01-M). 받는 동안 같이 나간 요청은 그대로 통한다
 *   요청은 쿠키의 토큰을 실어서(axiosInstance) 새 토큰을 쿠키에 쓰면 다른 탭의 요청도 새 토큰으로 나간다
 *   재발급 응답을 받지 못하면 서버는 이미 예전 토큰을 끊었을 수 있어 60초 안에 두 번 더 부른다. 그래도 받지 못하면 화면의 요청이 401 로 세션 만료 모달을 띄운다
 */

// 지금 토큰을 받은 뒤 새 토큰을 받을 때까지 (밀리초)
const RENEW_AFTER = 1000 * 60 * 60 * 24;
// 다시 부르기까지 기다리는 시간과 한 번의 제한 시간. 마지막 요청도 60초 안에 나가야 한다 (밀리초)
const RETRY_DELAYS = [3000, 10000];
const RENEW_TIMEOUT = 10000;

// guard: 'api' 회원앱, 'trainer' 트레이너앱
export default function AppTokenRenewal({guard}) {
    const {tokenKey} = AUTH_GUARDS[guard];
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const pathname = usePathname();
    const isRenewingRef = useRef(false);
    // 앱 복귀, 탭 복귀 리스너가 예전 렌더의 토큰을 들고 있어 지금 토큰은 ref 로 읽는다
    const tokenRef = useRef(token);
    tokenRef.current = token;

    // 응답이 없거나 5xx 면 다시 부른다. 기다리는 동안 로그아웃했거나 토큰이 바뀌면 그만둔다
    const requestRenewal = (currentToken, delays) => GUARD_AUTH_API[guard].renewToken({}, {...BACKGROUND_REQUEST_HANDLING_401_CONFIG, timeout: RENEW_TIMEOUT})
        .then(response => dispatch(actions.renewToken({guard, previousToken: currentToken, token: response.data.data.token})))
        .catch(async error => {
            if (error.response?.status < 500 || delays.length === 0) throw error;
            await new Promise(resolve => setTimeout(resolve, delays[0]));
            if (tokenRef.current === currentToken) return requestRenewal(currentToken, delays.slice(1));
        });

    const renewIfOld = () => {
        const currentToken = tokenRef.current;
        if (currentToken === null || isRenewingRef.current) return;

        const {iat, exp} = getTokenPayload(currentToken);
        const now = Date.now();
        if (exp * 1000 <= now || now - iat * 1000 < RENEW_AFTER) return;

        isRenewingRef.current = true;
        // 화면 뒤에서 보내서 실패해도 알림, 오류 화면을 띄우지 않고 다음 때에 다시 부른다. 401 은 다른 요청처럼 세션 만료 모달을 띄운다
        requestRenewal(currentToken, RETRY_DELAYS)
            .catch(error => console.error('로그인 토큰을 재발급하지 못했습니다.', error))
            .finally(() => {
                isRenewingRef.current = false;
            });
    };

    useEffect(() => {
        renewIfOld();
    // 페이지를 열 때, 로그인할 때와 화면을 옮길 때 본다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, pathname]);

    useAppPluginListener('appStateChange', ({isActive}) => {
        if (isActive) renewIfOld();
    });

    useEffect(() => {
        const renewWhenVisible = () => {
            if (document.visibilityState === 'visible') renewIfOld();
        };
        document.addEventListener('visibilitychange', renewWhenVisible);
        return () => document.removeEventListener('visibilitychange', renewWhenVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
}
