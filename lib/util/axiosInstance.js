import axios from 'axios';
import store, { persistor } from "@/app/store";
import Cookies from "js-cookie";
import form from "@/lib/util/form";
import { isLocal } from "@/lib/util/environment";
import { API_DEBUG_TOAST_DURATION, APP_NETWORK_ERROR_EVENT, APP_SESSION_EXPIRED_EVENT, AUTH_GUARDS, CENTER_ID_HEADER, CENTER_NOT_SELECTED_MESSAGE, CLIENT_PLATFORM_HEADER, CENTER_PAYMENT_REQUIRED_MESSAGE, OWNER_PAYMENT_REQUIRED_EVENT, USER_CENTER_NOT_SELECTED_EVENT } from "@/lib/util/constants";
import { addApiLog, setApiLogResponse } from "@/app/slices/apiDebugSlice";
import { getGuardByPathname, isPathUnder } from "@/lib/util/utils";
import { showAlert, showConfirm } from "@/lib/util/dialog";
import { showRejection } from "@/lib/util/memberRejections";
import { getClientPlatform } from "@/lib/util/clientPlatform";

const {dispatch} = store;

const CLIENT_ERRORS_API_PATH = '/api/client-errors';

const GUEST_GUARD = 'guest';
const GUEST_API_PATHS = ['/api/images', CLIENT_ERRORS_API_PATH];

const CENTERS_API_PATH = '/api/centers';

// 휴대폰 인증번호를 확인하면 서버가 주는 확인값. 같은 계정 유형, 같은 번호로 이어지는 가입, 로그인, 복구, 비밀번호 찾기 요청에만 실어 보낸다 (서버는 값이 맞는 요청만 그 인증을 쓴다)
const VERIFICATION_KEY = 'prot_verification';
const VERIFICATION_TOKEN_HEADER = 'X-Verification-Token';
// 서버의 인증 유효 시간(30분)이 지난 값은 보내지 않는다
const VERIFICATION_TTL_MS = 30 * 60 * 1000;

// 요청의 계정 유형과 번호. 본문에 번호가 없는 요청은 null
const verificationScope = (url, data) => {
    const contact = data instanceof FormData ? data.get('contact') : data?.contact;
    if (!contact) return null;
    const type = url.startsWith('/api/trainer/') ? 'trainer' : url.startsWith('/api/owner/') ? 'owner' : 'user';
    return `${type}:${String(contact).replace(/\D/g, '')}`;
};

// 화면에 따라 로그인한 계정의 토큰을 붙이는 경로. 사진 업로드는 대표 웹과 관리자 웹이 함께 쓴다
const SCREEN_GUARD_API_PATHS = [CLIENT_ERRORS_API_PATH, CENTERS_API_PATH, '/api/images'];

const resolveGuard = (url) => {
    if (GUEST_API_PATHS.includes(url)) return GUEST_GUARD;
    if (url.startsWith('/api/admin/')) return 'admin';
    if (url.startsWith('/api/trainer/')) return 'trainer';
    if (url.startsWith('/api/owner/')) return 'owner';
    return 'api';
};

const resolveTokenGuard = (url) => (SCREEN_GUARD_API_PATHS.includes(url) ? getGuardByPathname(location.pathname) : resolveGuard(url));

const isUnderPath = (prefix) => isPathUnder(location.pathname, prefix);

const APP_ERROR_PAGES = {
    api: {
        isAppPage: () => getGuardByPathname(location.pathname) === 'api',
        errorPathPrefix: '/error',
        retryPath: '/error/retry',
    },
    trainer: {
        isAppPage: () => getGuardByPathname(location.pathname) === 'trainer',
        errorPathPrefix: '/trainer/error',
        retryPath: '/trainer/error/retry',
    },
};

const showAppError = (error) => {
    if (!error.config || error.code === 'ERR_CANCELED' || error.config.skipErrorPage) return false;
    const errorPage = APP_ERROR_PAGES[resolveGuard(error.config.url)];
    if (!errorPage || !errorPage.isAppPage() || isUnderPath(errorPage.errorPathPrefix)) return false;
    if (!error.response) {
        window.dispatchEvent(new Event(APP_NETWORK_ERROR_EVENT));
        return true;
    }
    if (error.response.status === 404) {
        if (error.config.skipNotFoundPage) return false;

        location.replace(errorPage.retryPath);
        return true;
    }
    if (error.response.status >= 500) {
        location.href = errorPage.retryPath;
        return true;
    }
    return false;
};

const PC_WEB_ERROR_MESSAGES = {
    network: '인터넷 연결이 끊겼어요. 연결을 확인한 뒤 다시 시도해주세요.',
    server: '예상치 못한 오류가 발생했어요. 다시 시도해주세요.',
};

// 대표 웹 (Figma 16 네트워크 오류, 97 변경 저장 실패). 같은 창은 DialogHost 가 겹쳐 띄우지 않는다
const alertOwnerFailure = (message, config) => {
    if (config.method === 'get') {
        showAlert({title: '정보를 불러오지 못했습니다', description: message, buttonLabel: '다시 시도'}).then(isPressed => isPressed && location.reload());
        return;
    }
    const failure = {title: '변경 내용을 저장하지 못했어요', description: `${message} 입력한 내용은 유지됩니다.`, isCentered: true};
    // 상품이 든 저장은 서버에 저장됐을 수 있어 다시 저장하기 전에 확인하게 한다
    if (config.noResend) failure.description = `${message} 이미 저장됐을 수 있으니 회원의 이용권과 결제 내역을 확인한 뒤 다시 저장해 주세요.`;
    // 고치기(PATCH, PUT)는 다시 보내도 결과가 같아 창에서 바로 다시 저장한다. 등록, 삭제는 중복될 수 있어 알림만 띄운다
    if (config.resend) return showConfirm({...failure, confirmLabel: '다시 저장하기'});
    showAlert(failure);
};

const PC_WEB_ALERTS = {
    owner: alertOwnerFailure,
    admin: (message) => {
        showAlert({title: message});
    },
};

const alertPcWebError = (error) => {
    if (!error.config || error.code === 'ERR_CANCELED' || error.config.skipErrorPage || error.config.skipAlert) return false;
    const alertMessage = PC_WEB_ALERTS[resolveGuard(error.config.url)];
    if (!alertMessage) return false;
    if (!error.response) {
        return alertMessage(PC_WEB_ERROR_MESSAGES.network, error.config) ?? true;
    }
    if (error.response.status === 404 || error.response.status >= 500) {
        // 404 는 다시 보내도 같아 [다시 저장하기]를 두지 않는다
        return alertMessage(PC_WEB_ERROR_MESSAGES.server, error.response.status === 404 ? {...error.config, resend: undefined} : error.config) ?? true;
    }
    return false;
};

const sendToCenterGuard = (error) => {
    if (resolveGuard(error.config.url) !== 'api' || error.response.data.message !== CENTER_NOT_SELECTED_MESSAGE) return false;

    const event = new CustomEvent(USER_CENTER_NOT_SELECTED_EVENT, {detail: {message: error.response.data.message}, cancelable: true});

    return !window.dispatchEvent(event);
};


const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});

const RESPONSE_BODY_LIMIT = 2000;
const RETRY_KEEP_COUNT = 100;

const isApiDebugEnabled = () => isLocal() && API_DEBUG_TOAST_DURATION > 0;

const formatLogValue = (value) => {
    if (value instanceof File) return `File(${value.name})`;
    if (value === null) return 'null';
    if (value === '') return '""';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
};

const toLogEntries = (payload) => {
    if (!payload) return null;

    const entries = payload instanceof FormData ? [...payload.entries()] : Object.entries(payload);
    if (!entries.length) return null;

    return entries.map(([key, value]) => ({ key, value: formatLogValue(value) }));
};

const formatResponseBody = (data) => {
    if (data === null || data === undefined) return null;
    if (data instanceof Blob) return `Blob(${data.type}, ${data.size} bytes)`;

    const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

    return text.length > RESPONSE_BODY_LIMIT ? `${text.slice(0, RESPONSE_BODY_LIMIT)}\n...(생략)` : text;
};

const logApiResponse = (config, status, data) => {
    if (!config?.apiDebugLogId) return;

    dispatch(setApiLogResponse({
        id: config.apiDebugLogId,
        response: {
            status,
            duration: Date.now() - config.apiDebugStartedAt,
            body: formatResponseBody(data),
        },
    }));
};

let apiLogSeq = 0;
const retryRequests = new Map();

const keepRetryRequest = (id, request) => {
    retryRequests.set(id, request);

    if (retryRequests.size > RETRY_KEEP_COUNT)
        retryRequests.delete(retryRequests.keys().next().value);
};

export const retryApiRequest = (id) => {
    const request = retryRequests.get(id);
    if (!request) return;

    axiosInstance.request(request).catch(() => {});
};

axiosInstance.interceptors.request.use(
    (config) => {
        const requestedMethod = config.method;
        const retryRequest = isApiDebugEnabled()
            ? { ...config, method: requestedMethod, headers: { ...config.headers }, params: { ...config.params }, data: config.data && { ...config.data } }
            : null;

        const guard = resolveGuard(config.url);
        const tokenGuard = resolveTokenGuard(config.url);
        const token = tokenGuard === GUEST_GUARD ? null : (Cookies.get(AUTH_GUARDS[tokenGuard].tokenCookie) || null);
        const guestId = Cookies.get('guest_id') || null;
        const data = {};

        // 호출하는 쪽이 토큰을 직접 실었으면 쿠키의 토큰으로 덮어쓰지 않는다 (lib/util/socialLink 의 tokenRequestConfig)
        if (token && !config.headers['Authorization'])
            config.headers['Authorization'] = `Bearer ${token}`;

        const appState = store.getState().app;
        const centerId = appState.centerSyncedGuards[guard] ? appState[AUTH_GUARDS[guard].userKey]?.center_id : null;
        if (centerId)
            config.headers[CENTER_ID_HEADER] = centerId;

        config.headers[CLIENT_PLATFORM_HEADER] = getClientPlatform();

        const scope = verificationScope(config.url, config.data);
        const verification = scope && JSON.parse(sessionStorage.getItem(VERIFICATION_KEY));
        if (verification?.scope === scope && Date.now() < verification.expiresAt)
            config.headers[VERIFICATION_TOKEN_HEADER] = verification.token;

        if (guestId) {
            if(config.method === 'get' || config.method === 'delete') {
                config.params
                    ? config.params = {...config.params, guest_id: guestId}
                    : config.params = {guest_id: guestId};
            }
            else {
                config.data
                    ? config.data = {...config.data, guest_id: guestId}
                    : config.data = {guest_id: guestId};
            }
        }

        config.headers['Content-Type'] = 'multipart/form-data';

        // 다시 저장하기(대표 웹 저장 실패 창)에 쓰는, 바꾸기 전 요청
        if (!config.noResend && (config.method === 'patch' || config.method === 'put'))
            config.resend = {...config, data: config.data instanceof FormData ? config.data : {...config.data}};

        if(config.method === 'patch') {
            config.method = 'post';

            config.data['_method'] = 'patch';
        }

        if(config.method !== 'get')
            config.data = form.translate(config.data);

        if (isApiDebugEnabled()) {
            const logId = ++apiLogSeq;

            config.apiDebugLogId = logId;
            config.apiDebugStartedAt = Date.now();
            keepRetryRequest(logId, retryRequest);

            dispatch(addApiLog({
                id: logId,
                method: requestedMethod.toUpperCase(),
                url: config.url,
                params: toLogEntries(config.params),
                body: toLogEntries(config.data),
            }));
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

axiosInstance.interceptors.response.use(
    (response) => {
        logApiResponse(response.config, response.status, response.data);

        const verificationToken = response.data?.data?.verification_token;
        if (verificationToken && response.config.url.endsWith('/contact-verifications/verify')) {
            const {url, data} = response.config;
            sessionStorage.setItem(VERIFICATION_KEY, JSON.stringify({
                token: verificationToken,
                scope: verificationScope(url, typeof data === 'string' ? JSON.parse(data) : data),
                expiresAt: Date.now() + VERIFICATION_TTL_MS,
            }));
        }

        return response;
    },
    (error) => {
        logApiResponse(error.config, error.response?.status ?? null, error.response?.data ?? error.message);

        if (showAppError(error)) {
            return Promise.reject(error);
        }

        const alerted = alertPcWebError(error);
        if (alerted) {
            if (alerted === true) return Promise.reject(error);
            return alerted.then(isResend => isResend ? axiosInstance(error.config.resend) : Promise.reject(error));
        }

        if (error.response?.status === 422) {
            dispatch({
                type: "app/setErrors",
                payload: error.response.data.errors
            });

            if (!error.config?.skipAlert) showAlert({title: error.response.data.message});
        }

        if (error.response?.status === 401 && resolveGuard(error.config.url) !== GUEST_GUARD) {
            const guard = resolveGuard(error.config.url);

            dispatch({
                type: "app/clearAuth",
                payload: guard
            });

            if (!error.config?.skipRedirect) {
                const fullUrl = location.pathname + location.search;
                const loginUrl = `${AUTH_GUARDS[guard].loginPath}?redirect=` + encodeURIComponent(fullUrl);
                const appErrorPage = APP_ERROR_PAGES[guard];

                if (appErrorPage && appErrorPage.isAppPage()) {
                    window.dispatchEvent(new CustomEvent(APP_SESSION_EXPIRED_EVENT, {detail: {loginUrl}}));
                } else {
                    // 대표 웹은 만료를 알리고 로그인으로 보낸다 (Figma 11 로그인 / 세션 만료)
                    const notice = guard === 'owner' ? showAlert({title: '로그인이 만료됐습니다', description: '센터 회원 정보를 보호하기 위해 다시 로그인해 주세요.', buttonLabel: '다시 로그인'}) : null;
                    Promise.all([notice, persistor.flush()]).then(() => {
                        location.href = loginUrl;
                    });
                }
            }
        }

        if (error.response?.status === 403) {
            if (resolveGuard(error.config.url) === 'owner' && error.response.data.message === CENTER_PAYMENT_REQUIRED_MESSAGE) {
                window.dispatchEvent(new Event(OWNER_PAYMENT_REQUIRED_EVENT));
                return Promise.reject(error);
            }

            const isHandledMessage = error.config?.skipAlertMessages?.includes(error.response.data.message);
            if (!error.config?.skipAlert && !isHandledMessage && !sendToCenterGuard(error)) {
                // 대표 웹은 화면을 받지 못한 거절이면 접근 권한 창을 띄운다 (Figma 97)
                if (resolveGuard(error.config.url) === 'owner' && error.config.method === 'get')
                    showAlert({title: '이 페이지에 접근할 수 없어요', description: error.response.data.message, buttonLabel: '대시보드로', isCentered: true}).then(isPressed => isPressed && location.assign('/owner/dashboard'));
                else showRejection(error.response.data.message, resolveGuard(error.config.url) === 'api');
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
