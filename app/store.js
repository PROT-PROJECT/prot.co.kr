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

        guestId: guestId,
        user: null,
        admin: null,
        trainer: null,
        owner: null,
        token: getCookie(AUTH_GUARDS.api.tokenCookie) || null,
        adminToken: getCookie(AUTH_GUARDS.admin.tokenCookie) || null,
        trainerToken: getCookie(AUTH_GUARDS.trainer.tokenCookie) || null,
        ownerToken: getCookie(AUTH_GUARDS.owner.tokenCookie) || null,
        centerSyncedGuards: {},
        errors: {},
        message: null,
        coords: coords,
        categories: [],
    },
    reducers: {
        setPushToken: (state, action) => {
            state.pushToken = action.payload;
        },

        setAuth: (state, action) => {
            const { guard, user, token, isPersistent = true } = action.payload;
            const { userKey, tokenKey, tokenCookie } = AUTH_GUARDS[guard];

            state[userKey] = user;
            state[tokenKey] = token;
            state.centerSyncedGuards[guard] = true;

            isPersistent
                ? setPermanentCookie(tokenCookie, token)
                : setSessionCookie(tokenCookie, token);
        },
        setUser: (state, action) => {
            const { guard, user } = action.payload;
            const { userKey, tokenKey } = AUTH_GUARDS[guard];
            if (state[tokenKey] === null) return;

            state[userKey] = user;
            state.centerSyncedGuards[guard] = true;
        },
        renewToken: (state, action) => {
            const { guard, previousToken, token } = action.payload;
            const { tokenKey, tokenCookie } = AUTH_GUARDS[guard];
            if (state[tokenKey] !== previousToken) return;

            state[tokenKey] = token;
            setPermanentCookie(tokenCookie, token);
        },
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

const appPersistConfig = {
    key: 'app',
    storage,
    whitelist: Object.values(AUTH_GUARDS).map(guard => guard.userKey),
};

const store = configureStore({
    reducer: {
        app: persistReducer(appPersistConfig, slices.reducer),
        address: addressSlice.reducer,
        apiDebug: apiDebugSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);
export const actions = slices.actions;
export default store;
