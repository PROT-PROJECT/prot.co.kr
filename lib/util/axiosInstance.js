// lib/axiosInstance.js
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

// 화면 오류 기록 API (app/error.jsx). 비회원 API 다
const CLIENT_ERRORS_API_PATH = '/api/client-errors';

const GUEST_GUARD = 'guest';
const GUEST_API_PATHS = ['/api/images', CLIENT_ERRORS_API_PATH];

// 누구나 부르는 센터 목록 API. 회원앱과 트레이너앱의 센터 고르기가 같이 부른다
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

// 요청 주소로 가드를 고른다. 관리자 API(/api/admin/...)는 관리자 토큰을, 트레이너앱 API(/api/trainer/...)는 트레이너 토큰을, 대표 웹 API(/api/owner/...)는 대표 토큰을, 비회원 API 는 토큰 없이, 나머지는 회원 토큰을 붙인다
// 회원앱이 부르는 트레이너 API(/api/trainers/...)는 회원 API 라 회원 토큰이다
const resolveGuard = (url) => {
    if (GUEST_API_PATHS.includes(url)) return GUEST_GUARD;
    if (url.startsWith('/api/admin/')) return 'admin';
    if (url.startsWith('/api/trainer/')) return 'trainer';
    if (url.startsWith('/api/owner/')) return 'owner';
    return 'api';
};

// 요청에 붙일 토큰의 가드. 화면 오류 기록과 센터 목록은 지금 화면 묶음(회원앱, 트레이너앱, 대표 웹, 관리자)의 가드이고, 나머지는 요청 주소의 가드다
// 백엔드가 가드마다 계정을 찾아(AuthUtils::getAccount) 오류 기록(ClientErrorController)과 내 주변보기의 위치정보 이용 기록(CenterController)에 남긴다. 토큰이 없거나 만료됐으면 계정 없이 처리한다
const resolveTokenGuard = (url) => (SCREEN_GUARD_API_PATHS.includes(url) ? getGuardByPathname(location.pathname) : resolveGuard(url));

// 주소가 그 앞부분 자체이거나 그 아래 화면인지 (/trainer 는 /trainer, /trainer/home 과 맞고 /trainers 와는 맞지 않는다)
const isUnderPath = (prefix) => isPathUnder(location.pathname, prefix);

/*
 * 오류 화면을 보여 주는 앱. 가드마다 그 앱 화면인지와 다시시도 화면 주소, 오류 화면 주소 앞부분을 둔다
 * 트레이너앱 오류 화면은 Figma 에 없어 회원앱 다시시도, 네트워크오류 화면(ErrorNotice)을 같이 쓴다 (정해야할것 트레이너연동-3)
 */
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

/*
 * 회원앱 화면에서 회원 API 가, 트레이너앱 화면에서 트레이너 API 가 실패했을 때 그 앱 오류 화면을 보여 준다 (01 프론트 연동). 호출부가 직접 처리하면 skipErrorPage 를 준다
 * - 응답이 오지 않으면(오프라인 등) 네트워크오류. 오프라인이면 오류 화면 문서도 받을 수 없어 주소를 옮기지 않고 보던 화면 위에 띄운다 (NetworkErrorOverlay)
 * - 서버 오류(5xx)면 다시시도 화면으로 옮긴다. 그 화면의 이전 화면으로가 실패한 화면으로 돌아가 다시 부르게 기록을 남기고 이동한다
 * - 없는 항목(404)도 다시시도 화면으로 옮긴다. 회원, 트레이너 API 는 주소의 id 가 없을 때(지운 글, 잘못된 링크)만 404 를 내고 안내할 화면이 따로 없다.
 *   다시 불러도 또 404 라서, 실패한 화면을 기록에서 바꿔(replace) 이전 화면으로가 그 앞 화면으로 가게 한다
 *   호출부가 없는 항목을 화면에 직접 안내하면 skipNotFoundPage 를 준다 (SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG. 지운 게시글, 지운 PT 예약 신청과 그 신청에 누른 버튼, 센터에서 삭제된 회원, 탈퇴한 트레이너). 응답이 없거나 서버 오류일 때는 그대로 오류 화면을 보여준다
 * 요청 인터셉터에서 난 오류처럼 config 가 없는 오류는 원래 오류 그대로 던지게 건드리지 않는다
 */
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

// 대표 웹, 관리자 API 실패 알림 문구. 회원앱 네트워크오류, 다시시도 화면 문구를 PC 화면에 맞게 한 줄로 쓴다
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

// 실패 알림을 띄우는 곳. 대표 웹은 브라우저 alert 이고, 관리자는 레이아웃의 공용 모달(DialogHost)이다 (떠 있거나 기다리는 같은 알림은 다시 넣지 않는다)
const PC_WEB_ALERTS = {
    owner: alertOwnerFailure,
    admin: (message) => {
        showAlert({title: message});
    },
};

/*
 * 대표 웹, 관리자 API 가 응답 없이 실패하거나(오프라인 등) 서버 오류(5xx), 없는 항목(404)이면 알림으로 알린다
 * 두 화면 모두 오류 화면 시안이 없어(퍼블리싱 결정 대표웹 만들지 않은 프레임, 관리자는 Figma 시안 없음) 보던 화면에 남고 오류 화면 대신 알림만 띄운다 (정해야할것 대표연동-2)
 * 호출부가 직접 처리하면 회원앱, 트레이너앱 오류 화면과 같이 skipErrorPage 나 skipAlert 를 준다
 */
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

/*
 * 회원 API 가 지금 센터가 없다고 거절하면(CENTER_NOT_SELECTED_MESSAGE) 알림 대신 CenterGuard 에 맡긴다. CenterGuard 가 받았으면 true
 * CenterGuard 는 내 정보를 다시 받아 센터가 없으면 센터 선택으로 보내고, 센터가 남아 있으면 이 문구를 알림으로 띄운다
 * CenterGuard 가 없는 화면이면 아무도 받지 않아 false 이고, 지금처럼 알림을 띄운다
 */
const sendToCenterGuard = (error) => {
    if (resolveGuard(error.config.url) !== 'api' || error.response.data.message !== CENTER_NOT_SELECTED_MESSAGE) return false;

    const event = new CustomEvent(USER_CENTER_NOT_SELECTED_EVENT, {detail: {message: error.response.data.message}, cancelable: true});

    return !window.dispatchEvent(event);
};


const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});

const RESPONSE_BODY_LIMIT = 2000;
// 재요청용 원본 요청은 최근 N 건만 들고 있는다 (그보다 오래된 토스트를 고정해 뒀다면 재요청 버튼이 동작하지 않는다)
const RETRY_KEEP_COUNT = 100;

// 유지 시간을 0 으로 두면 기록 자체를 하지 않는다 (토스트도 뜨지 않는다)
const isApiDebugEnabled = () => isLocal() && API_DEBUG_TOAST_DURATION > 0;

// 토스트 한 줄에 찍을 값 문자열. 파일은 이름만, 빈 값은 눈에 보이게 따옴표로 남긴다
const formatLogValue = (value) => {
    if (value instanceof File) return `File(${value.name})`;
    if (value === null) return 'null';
    if (value === '') return '""';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
};

/*
 * 로컬 전용 API 호출 토스트(ApiDebugToast)에 뿌릴 { key, value } 목록.
 * 요청 직전의 body 는 FormData 라 항목을 풀어서 담는다 (키가 name, options[0][price] 형태로 이미 평탄화돼 있다)
 */
const toLogEntries = (payload) => {
    if (!payload) return null;

    const entries = payload instanceof FormData ? [...payload.entries()] : Object.entries(payload);
    if (!entries.length) return null;

    return entries.map(([key, value]) => ({ key, value: formatLogValue(value) }));
};

// 토스트의 응답 보기에 뿌릴 본문. 엑셀/파일 같은 Blob 은 내용 대신 종류만 남긴다
const formatResponseBody = (data) => {
    if (data === null || data === undefined) return null;
    if (data instanceof Blob) return `Blob(${data.type}, ${data.size} bytes)`;

    const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

    return text.length > RESPONSE_BODY_LIMIT ? `${text.slice(0, RESPONSE_BODY_LIMIT)}\n...(생략)` : text;
};

// 성공/실패 양쪽 인터셉터가 부른다. 요청 때 심어 둔 id 가 없으면(기록을 끈 요청) 무시한다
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

/*
 * 토스트의 재요청 버튼이 쓸 원본 요청. File 이 섞여 store 에 못 담으므로 여기 Map 에 둔다.
 * 인터셉터를 타기 전 값이라 재요청하면 guest_id 주입과 FormData 변환을 처음부터 다시 밟고, 새 토스트가 하나 더 쌓인다
 */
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

    // 실패해도 결과가 새 토스트의 응답에 남으므로 여기서는 잡아둔다 (미처리 rejection 으로 개발 오버레이가 뜨는 것 방지)
    axiosInstance.request(request).catch(() => {});
};

// 요청 인터셉터
axiosInstance.interceptors.request.use(
    (config) => {
        // 아래에서 patch 가 POST 로 스푸핑되므로 토스트에 찍을 원래 메서드를 먼저 잡아둔다
        const requestedMethod = config.method;
        // 재요청용 원본. params/data 는 아래에서 guest_id 주입과 _method 스푸핑으로 바뀌므로 복사해 둔다
        const retryRequest = isApiDebugEnabled()
            ? { ...config, method: requestedMethod, headers: { ...config.headers }, params: { ...config.params }, data: config.data && { ...config.data } }
            : null;

        // 요청 전에 헤더에 그 요청의 가드 토큰 추가
        const guard = resolveGuard(config.url);
        const tokenGuard = resolveTokenGuard(config.url);
        const token = tokenGuard === GUEST_GUARD ? null : (Cookies.get(AUTH_GUARDS[tokenGuard].tokenCookie) || null);
        const guestId = Cookies.get('guest_id') || null;
        const data = {};

        // 호출하는 쪽이 토큰을 직접 실었으면 쿠키의 토큰으로 덮어쓰지 않는다 (lib/util/socialLink 의 tokenRequestConfig)
        if (token && !config.headers['Authorization'])
            config.headers['Authorization'] = `Bearer ${token}`;

        /*
         * 이 화면이 보고 있는 센터(내 정보의 center_id)를 보낸다. 회원, 트레이너, 대표 API 는 이 센터로 일한다 (00 공통 규칙 지금 센터)
         * 이번에 연 페이지에서 서버 응답으로 내 정보를 맞춘 뒤(centerSyncedGuards)에만 보낸다. 맞춘 값은 페이지마다 메모리에 있어서,
         *   다른 탭이나 기기에서 센터를 바꿔도 이 페이지의 요청은 보던 센터로 간다
         * 맞추기 전(새로 연 페이지의 첫 내 정보 요청, 로그인)이나 로그인 전, 센터가 없으면(관리자 포함) 보내지 않고 서버는 계정에 저장된 지금 센터로 일한다
         */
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

        // 로컬에서만 방금 나간 요청을 우하단 토스트로 보여준다 (ApiDebugToast)
        if (isApiDebugEnabled()) {
            const logId = ++apiLogSeq;

            // 응답 인터셉터가 이 값으로 같은 토스트를 찾아 응답을 채운다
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

// 응답 인터셉터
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
        // 네트워크 끊김처럼 응답 자체가 없는 실패는 상태 대신 메시지를 남긴다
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

        // 비회원 API 는 로그인한 가드가 없어 로그아웃하지 않는다
        if (error.response?.status === 401 && resolveGuard(error.config.url) !== GUEST_GUARD) {
            // 요청 주소의 가드만 로그아웃한다 (관리자 API 가 401 이어도 사용자 로그인은 그대로 둔다)
            const guard = resolveGuard(error.config.url);

            dispatch({
                type: "app/clearAuth",
                payload: guard
            });

            if (!error.config?.skipRedirect) {
                const fullUrl = location.pathname + location.search;
                // URL에서 locale prefix 추출 (/ko/..., /en/... 등)
                // const localeMatch = location.pathname.match(/^\/([a-z]{2})\//);
                // const locale = localeMatch ? localeMatch[1] : 'ko';
                const loginUrl = `${AUTH_GUARDS[guard].loginPath}?redirect=` + encodeURIComponent(fullUrl);
                const appErrorPage = APP_ERROR_PAGES[guard];

                // 회원앱, 트레이너앱 화면이면 바로 옮기지 않고 세션 만료 모달(SessionExpiredOverlay)을 띄운다. [로그인] 을 누르면 로그인 화면으로 간다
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

            // skipAlertMessages: 호출부가 이 문구들만 자체 피드백(모달)으로 처리하는 경우. 다른 문구는 알림으로 띄운다
            // 회원 API 의 지금 센터가 없다는 거절은 CenterGuard 가 받으면 알림을 띄우지 않는다 (sendToCenterGuard)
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
