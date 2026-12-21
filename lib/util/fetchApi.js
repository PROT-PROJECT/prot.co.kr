import {AUTH_GUARDS} from "@/lib/util/constants";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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
