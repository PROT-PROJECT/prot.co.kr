import Cookies from 'js-cookie';

// 영구 쿠키 설정을 위한 기본 옵션
const PERMANENT_COOKIE_OPTIONS = {
    expires: 365 * 10,
    secure: true,
    sameSite: 'None'
};

// 영구 쿠키 설정
export const setPermanentCookie = (key, value) => {
    Cookies.set(key, value, PERMANENT_COOKIE_OPTIONS);
};

// 브라우저를 닫으면 사라지는 쿠키 설정 (만료일 없음). 대표 웹 로그인 상태 유지를 끄고 받은 토큰
export const setSessionCookie = (key, value) => {
    const {expires, ...sessionCookieOptions} = PERMANENT_COOKIE_OPTIONS;
    Cookies.set(key, value, sessionCookieOptions);
};

// JSON 데이터를 영구 쿠키로 설정
export const setPermanentJsonCookie = (key, value) => {
    Cookies.set(key, JSON.stringify(value), PERMANENT_COOKIE_OPTIONS);
};

// 쿠키 가져오기
export const getCookie = (key) => {
    return Cookies.get(key);
};

// JSON 쿠키 가져오기
export const getJsonCookie = (key) => {
    const value = Cookies.get(key);
    return value ? JSON.parse(value) : null;
};

// 쿠키 삭제
export const removeCookie = (key) => {
    Cookies.remove(key);
};