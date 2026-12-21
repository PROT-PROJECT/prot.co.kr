import {useSyncExternalStore} from "react";
import {useDispatch, useSelector} from "react-redux";
import {actions, persistor} from "@/app/store";
import usersApi from "@/lib/api/usersApi";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import {AUTH_GUARDS} from "@/lib/util/constants";
import {getSafeRedirectPath, sleep} from "@/lib/util/utils";

const GUARD_ME_API = {
    api: usersApi,
    trainer: trainerAuthApi,
    owner: ownerAuthApi,
    admin: adminAuthApi,
};

const emptySubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

export default function useAuth(guard = 'api') {
    const {userKey, tokenKey, loginPath, homePath} = AUTH_GUARDS[guard];
    const user = useSelector(state => state.app[userKey]);
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const hydrated = useHydrated();
    const isAuthenticated = hydrated && !!user?.id && !!token;

    const logout = async ({nextPath = loginPath, replace = false} = {}) => {
        dispatch(actions.clearAuth(guard));
        await persistor.flush();
        if (replace) {
            window.location.replace(nextPath);
            return;
        }
        window.location.href = nextPath;
    }
    const refreshUser = async (options = {skipRedirect: false}) => {
        const meApi = GUARD_ME_API[guard];
        if (!meApi) {
            throw new Error(`'${guard}' 가드에는 사용자 정보 조회 API 가 없습니다`);
        }
        const response = await meApi.me(options);
        dispatch(actions.setUser({guard, user: response.data.data}));
        return response.data.data;
    }
    const updateUser = (params) => {
        if(typeof params !== 'object' || Array.isArray(params)) {
            console.warn('사용자 데이터 변경 실패: 유효하지 않은 매개변수');
            return;
        }
        if(!user) {
            console.warn('사용자 데이터 변경 실패');
            return;
        }
        dispatch(actions.setUser({
            guard,
            user: {
                ...user,
                ...params
            },
        }));
    }

    const login = async (loginUser, loginToken, nextPath = null, {replace = false, isPersistent = true} = {}) => {
        dispatch(actions.setAuth({guard, user: loginUser, token: loginToken, isPersistent}));
        await sleep(200);

        const nextUrl = nextPath ?? getSafeRedirectPath(new URLSearchParams(window.location.search).get('redirect'), homePath);

        if (replace) {
            window.location.replace(nextUrl);
            return;
        }
        window.location.href = nextUrl;
    }
    return {
        isAuthenticated,
        user,
        login,
        logout,
        refreshUser,
        updateUser,
    };
}
