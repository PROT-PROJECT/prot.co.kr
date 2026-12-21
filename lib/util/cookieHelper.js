import Cookies from 'js-cookie';

const PERMANENT_COOKIE_OPTIONS = {
    expires: 365 * 10,
    secure: true,
    sameSite: 'None'
};

export const setPermanentCookie = (key, value) => {
    Cookies.set(key, value, PERMANENT_COOKIE_OPTIONS);
};

export const setSessionCookie = (key, value) => {
    const {expires, ...sessionCookieOptions} = PERMANENT_COOKIE_OPTIONS;
    Cookies.set(key, value, sessionCookieOptions);
};

export const setPermanentJsonCookie = (key, value) => {
    Cookies.set(key, JSON.stringify(value), PERMANENT_COOKIE_OPTIONS);
};

export const getCookie = (key) => {
    return Cookies.get(key);
};

export const getJsonCookie = (key) => {
    const value = Cookies.get(key);
    return value ? JSON.parse(value) : null;
};

export const removeCookie = (key) => {
    Cookies.remove(key);
};