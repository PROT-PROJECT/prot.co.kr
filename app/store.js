import { configureStore, createSlice } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import { setPermanentCookie, setPermanentJsonCookie, setSessionCookie, getCookie, getJsonCookie, removeCookie } from '@/lib/util/cookieHelper';
import { AUTH_GUARDS } from '@/lib/util/constants';
import addressSlice from "@/app/slices/addressSlice";
import apiDebugSlice from "@/app/slices/apiDebugSlice";

const createNoopStorage = () => ({
    getItem: () => Promise.resolve(null),
    setItem: (key, value) => Promise.resolve(value),
    removeItem: () => Promise.resolve(),
});

const createLocalStorage = () => ({
    getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
    setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
    removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
});

const storage = typeof window === 'undefined' ? createNoopStorage() : createLocalStorage();

const coords = getJsonCookie("coords");
const guestId = getCookie('guest_id') || null;

const slices = createSlice({
    name: 'app',
    initialState: {
        pushToken: null,

        // 웹 관련
        guestId: guestId,
        // 가드별 로그인 정보 (constants.js 의 AUTH_GUARDS). 사용자 정보는 redux-persist 가 localStorage 에서 채우고, 토큰은 쿠키에서 읽는다
        user: null,
        admin: null,
        trainer: null,
        owner: null,
        token: getCookie(AUTH_GUARDS.api.tokenCookie) || null,
        adminToken: getCookie(AUTH_GUARDS.admin.tokenCookie) || null,
        trainerToken: getCookie(AUTH_GUARDS.trainer.tokenCookie) || null,
        ownerToken: getCookie(AUTH_GUARDS.owner.tokenCookie) || null,
        // 이번에 연 페이지에서 서버 응답(로그인, 내 정보, 센터 고르기)으로 사용자 정보를 맞춘 가드. localStorage 에 저장하지 않아 페이지를 새로 열면 비어 있다
        // axiosInstance 는 맞춘 가드의 요청에만 저장된 지금 센터를 실어 보낸다. 새로 연 페이지는 서버에 저장된 지금 센터로 시작한다 (00 공통 규칙 지금 센터)
        centerSyncedGuards: {},
        errors: {},
        message: null,
        coords: coords,
        categories: [],
    },
    reducers: {
        // 앱 관련
        setPushToken: (state, action) => {
            state.pushToken = action.payload;
        },

        // 웹 관련
        // 로그인. payload: { guard: 'api' | 'trainer' | 'owner' | 'admin', user, token, isPersistent }
        // 사용자 정보는 state 에만 두면 redux-persist 가 localStorage 에 저장하고, 토큰은 쿠키에도 저장한다
        // isPersistent: false 면 브라우저를 닫으면 사라지는 쿠키에 둔다 (대표 웹 로그인 상태 유지를 끈 로그인). 기본은 영구 쿠키
        setAuth: (state, action) => {
            const { guard, user, token, isPersistent = true } = action.payload;
            const { userKey, tokenKey, tokenCookie } = AUTH_GUARDS[guard];

            state[userKey] = user;
            state[tokenKey] = token;
            // 로그인 응답의 사용자 정보는 서버 값이다
            state.centerSyncedGuards[guard] = true;

            isPersistent
                ? setPermanentCookie(tokenCookie, token)
                : setSessionCookie(tokenCookie, token);
        },
        // 사용자 정보 갱신 (useAuth 의 refreshUser, updateUser). payload: { guard, user }
        // 토큰과 쿠키는 건드리지 않는다. 화면이 들고 있던 예전 토큰을 다시 넣으면 재발급한 토큰(renewToken)이 예전 토큰으로 되돌아가고,
        //   대표 웹의 브라우저를 닫으면 사라지는 쿠키가 영구 쿠키로 바뀐다
        // 로그아웃한 뒤 늦게 온 응답이면(토큰이 없으면) 넣지 않는다
        setUser: (state, action) => {
            const { guard, user } = action.payload;
            const { userKey, tokenKey } = AUTH_GUARDS[guard];
            if (state[tokenKey] === null) return;

            state[userKey] = user;
            // refreshUser, updateUser 는 서버가 돌려준 사용자 정보를 넣는다
            state.centerSyncedGuards[guard] = true;
        },
        // 토큰 재발급 (AppTokenRenewal). payload: { guard: 'api' | 'trainer', previousToken, token }
        // 재발급하는 사이 로그아웃하거나 다시 로그인해서 토큰이 바뀌었으면 넣지 않는다 (로그아웃한 사람이 다시 로그인되지 않게)
        // 재발급은 회원앱, 트레이너앱만 해서 로그인 때처럼 영구 쿠키에 둔다
        renewToken: (state, action) => {
            const { guard, previousToken, token } = action.payload;
            const { tokenKey, tokenCookie } = AUTH_GUARDS[guard];
            if (state[tokenKey] !== previousToken) return;

            state[tokenKey] = token;
            setPermanentCookie(tokenCookie, token);
        },
        // 로그아웃. payload: 가드 이름 ('api' | 'trainer' | 'owner' | 'admin'). 다른 가드의 로그인은 그대로 둔다
        clearAuth: (state, action) => {
            const { userKey, tokenKey, tokenCookie } = AUTH_GUARDS[action.payload];

            state[userKey] = null;
            state[tokenKey] = null;
            state.centerSyncedGuards[action.payload] = false;
            removeCookie(tokenCookie);
        },
        setErrors: (state, action) => {
            state.errors = action.payload;
        },
        setMessage: (state, action) => {
            state.message = action.payload;
        },
        setCoords: (state, action) => {
            state.coords = action.payload;
            setPermanentJsonCookie("coords", action.payload);
        },
        // 카테고리 상태를 업데이트하는 리듀서 추가
        setCategories: (state, action) => {
            state.categories = action.payload;
        },
        setGuestId: (state, action) => {
            if(!state.guestId){
                const timestamp = Date.now().toString(36);
                const randomPart = Math.random().toString(36).substring(2, 8);

                const guestId = timestamp + randomPart;

                state.guestId = guestId;

                setPermanentCookie('guest_id', guestId);
            }
        },
    },
});

// 가드별 사용자 정보만 localStorage 에 저장한다 (토큰은 쿠키)
const appPersistConfig = {
    key: 'app',
    storage,
    whitelist: Object.values(AUTH_GUARDS).map(guard => guard.userKey),
};

// 스토어 설정
const store = configureStore({
    reducer: {
        app: persistReducer(appPersistConfig, slices.reducer),
        address: addressSlice.reducer,
        apiDebug: apiDebugSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // redux-persist 가 보내는 액션 무시
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

// PersistGate 없이 persistStore 만 불러 localStorage 와 자동으로 동기화한다 (components/RootLayout.jsx 주석)
export const persistor = persistStore(store);
// 액션과 리듀서를 내보내는 대신 appSlice 자체를 내보냅니다.
export const actions = slices.actions;
export default store;
