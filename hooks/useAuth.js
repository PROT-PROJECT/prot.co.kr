import {useSyncExternalStore} from "react";
import {useDispatch, useSelector} from "react-redux";
import {actions, persistor} from "@/app/store";
import usersApi from "@/lib/api/usersApi";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import {AUTH_GUARDS} from "@/lib/util/constants";
import {clearPendingLink, linkPendingSocial} from "@/lib/util/socialLink";
import {getSafeRedirectPath, sleep} from "@/lib/util/utils";

// 가드별 사용자 정보 조회 API (refreshUser 가 쓴다). 트레이너, 대표, 관리자는 회원과 다른 계정이라 조회 API 도 따로 있다
const GUARD_ME_API = {
    api: usersApi,
    trainer: trainerAuthApi,
    owner: ownerAuthApi,
    admin: adminAuthApi,
};

// 가드별로 updateUser 가 센터가 담긴 내 정보를 저장한 횟수. 그보다 먼저 시작한 refreshUser 의 늦은 응답은 저장하지 않는다 (지점을 바꾼 뒤 이전 지점이 덮지 않게)
const centerWrites = {};

// 로그인 정보는 쿠키와 localStorage 에 있어서 서버 렌더에서는 항상 비로그인이다.
// 하이드레이션이 끝나기 전까지는 서버와 같게 비로그인으로 보고, 서버 HTML 과 어긋나지 않게 한다 (React 의 isHydrated 관용구, 마리오부킹 useAuth 와 같은 방식)
const emptySubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

/**
 * 가드별 인증 훅. 가드마다 사용자 정보와 토큰을 따로 두어 사용자와 관리자로 동시에 로그인할 수 있다
 * @param {'api'|'trainer'|'owner'|'admin'} guard 기본은 'api' (일반 사용자). 트레이너앱 화면에서는 'trainer', 대표 웹 화면에서는 'owner', 관리자 화면에서는 'admin'
 */
export default function useAuth(guard = 'api') {
    const {userKey, tokenKey, loginPath, homePath} = AUTH_GUARDS[guard];
    const user = useSelector(state => state.app[userKey]);
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const hydrated = useHydrated();
    const isAuthenticated = hydrated && !!user?.id && !!token;
    // 토큰만 있고 저장된 내 정보가 비었을 수 있다 (다른 탭이 localStorage 를 덮어쓴 경우 등). 내 정보 맞추기는 이 값을 본다
    const hasToken = hydrated && !!token;

    // nextPath: 로그인 정보를 지운 뒤 갈 화면 (기본은 로그인 화면)
    // replace: 기록을 바꿔(replace) 간다. 탈퇴처럼 뒤로가기로 끝난 흐름에 돌아오면 안 될 때 준다 (퍼블리싱 결정 흐름을 끝내는 이동)
    // 페이지를 새로 열어서 받아 둔 쿼리도 같이 사라진다
    const logout = async ({nextPath = loginPath, replace = false} = {}) => {
        clearPendingLink(guard);
        dispatch(actions.clearAuth(guard));
        // redux-persist 는 localStorage 에 조금 늦게 쓴다. 쓰기 전에 페이지를 떠나면 지운 사용자 정보가 남으니, 다 쓴 뒤 이동한다
        await persistor.flush();
        if (replace) {
            window.location.replace(nextPath);
            return;
        }
        window.location.href = nextPath;
    }
    // 사용자 정보 새로고침, 401 시 인터셉터에서 이 가드의 user/token 초기화 후 세션 만료 모달(회원앱, 트레이너앱) 또는 로그인페이지로 이동
    // 용도: DB 데이터를 싱크하기 위해 로그인 상태에서 사용자 정보를 새로고침할 때 사용
    const refreshUser = async (options = {skipRedirect: false}) => {
        const meApi = GUARD_ME_API[guard];
        if (!meApi) {
            throw new Error(`'${guard}' 가드에는 사용자 정보 조회 API 가 없습니다`);
        }
        const writesBefore = centerWrites[guard];
        const response = await meApi.me(options);
        if (centerWrites[guard] === writesBefore) dispatch(actions.setUser({guard, user: response.data.data}));
        return response.data.data;
    }
    const updateUser = (params) => {
        if(typeof params !== 'object' || Array.isArray(params)) {
            console.warn('사용자 데이터 변경 실패: 유효하지 않은 매개변수');
            return;
        }
        // 저장된 내 정보가 비어 있어도 통째로 받은 내 정보(id 있음)는 저장한다
        if(!user && !params?.id) {
            console.warn('사용자 데이터 변경 실패');
            return;
        }
        if (params?.center_id !== undefined) centerWrites[guard] = (centerWrites[guard] ?? 0) + 1;
        dispatch(actions.setUser({
            guard,
            user: {
                ...user,
                ...params
            },
        }));
    }

    // nextPath: 로그인 뒤 꼭 가야 하는 화면 (센터가 없는 회원의 센터 선택처럼). 주면 redirect 보다 먼저다
    // replace: 기록을 바꿔(replace) 간다. 뒤로가기로 로그인, 가입 화면에 돌아오면 안 될 때 준다 (회원앱, 트레이너앱, 대표 웹의 로그인과 가입. 퍼블리싱 결정 흐름을 끝내는 이동)
    // isPersistent: false 면 토큰을 브라우저를 닫으면 사라지는 쿠키에 둔다 (대표 웹 로그인 상태 유지를 끈 로그인)
    const login = async (loginUser, loginToken, nextPath = null, {replace = false, isPersistent = true, provider = null} = {}) => {
        // 로그인하는 모든 길이 여기를 지난다. 간편 로그인 티켓은 로그인 정보를 저장하기 전에 정리한다 (lib/util/socialLink)
        await linkPendingSocial(guard, loginToken, provider);
        dispatch(actions.setAuth({guard, user: loginUser, token: loginToken, isPersistent}));
        await sleep(200);

        // 로그인 전에 보던 화면으로 돌려보낸다. redirect 는 로그인 화면으로 보내는 쪽이 싣는다 (proxy, axiosInstance 의 401 처리, 로그인 버튼이 쓰는 utils 의 getLoginPath)
        // useSearchParams 를 쓰지 않고 누를 때 주소에서 읽는다. 헤더도 이 훅을 써서, useSearchParams 를 쓰면 정적 화면 전체가 서버에서 그려지지 않는다(BAILOUT)
        const nextUrl = nextPath ?? getSafeRedirectPath(new URLSearchParams(window.location.search).get('redirect'), homePath);

        if (replace) {
            window.location.replace(nextUrl);
            return;
        }
        window.location.href = nextUrl;
    }
    return {
        isAuthenticated,
        hasToken,
        user,
        login,
        logout,
        refreshUser,
        updateUser,
    };
}
