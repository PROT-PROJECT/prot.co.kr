import {AUTH_GUARDS} from "@/lib/util/constants";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// 서버 컴포넌트가 로그인한 회원의 API 를 기다리는 최대 시간 (fetchWithToken). 넘으면 받지 못한 것으로 보고 화면은 브라우저에서 받는다
// 응답이 늦은 API 때문에 홈으로 가는 화면 이동이 멈춰 있지 않게 한다
const SERVER_FETCH_TIMEOUT_MS = 2000;

export const fetchApi = async (path, {revalidate = 60, locale = 'ko'} = {}) => {
    const separator = path.includes('?') ? '&' : '?';
    const res = await fetch(`${API_URL}${path}${separator}locale=${locale}`, {
        next: {revalidate},
        headers: {
            'Accept-Language': locale,
        },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
}

/*
 * 서버 컴포넌트에서 로그인한 회원으로 API 를 GET 해서 응답 본문을 그대로 돌려준다 (회원 홈 SSR)
 * 회원 토큰 쿠키를 Bearer 로 싣는다. 지금 센터 헤더(X-Center-Id)는 싣지 않아서 서버가 계정에 저장된 센터로 응답한다 (브라우저가 화면을 처음 열 때와 같다)
 * 받지 못하면(토큰 없음, 응답 없음, 시간 초과, 4xx, 5xx) null 이다. 화면은 그 값을 쓰지 않고 브라우저에서 다시 받아 axiosInstance 의 오류 처리(세션 만료 모달, 다시시도 화면, 네트워크오류)를 그대로 탄다
 *   4xx 는 로그인 만료, 센터 없음처럼 회원 상태에 따른 응답이라 서버 로그에 남기지 않고, 응답 없음과 5xx 만 남긴다
 * cookieStore: next/headers 의 cookies(), params: 쿼리스트링 값
 */
export const fetchWithToken = async (url, cookieStore, params = {}) => {
    const token = cookieStore.get(AUTH_GUARDS.api.tokenCookie)?.value;
    if (!token) return null;

    const locale = cookieStore.get('NEXT_LOCALE')?.value || 'ko';
    const queryString = new URLSearchParams(params).toString();
    let res;
    try {
        res = await fetch(`${API_URL}${url}${queryString ? `?${queryString}` : ''}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'Accept-Language': locale,
            },
            cache: 'no-store',
            signal: AbortSignal.timeout(SERVER_FETCH_TIMEOUT_MS),
        });
    } catch (error) {
        console.error(`[SSR] ${url} 응답 없음`, error);
        return null;
    }

    if (!res.ok) {
        if (res.status >= 500) console.error(`[SSR] ${url} ${res.status}`);
        return null;
    }

    return res.json();
};
