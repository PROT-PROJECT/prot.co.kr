import {useMutation} from "@tanstack/react-query";
import {useSelector} from "react-redux";
import useAuth from "@/hooks/useAuth";
import {GUARD_AUTH_API} from "@/lib/api/guardAuthApis";
import {GUARD_PUSH_TOKEN_API} from "@/lib/util/pushNotifications";

/*
 * 회원앱, 트레이너앱의 로그아웃. 로그아웃 API 로 토큰을 무효화한 뒤 그 가드의 로그인 정보를 지우고 그 앱 로그인 화면으로 간다
 * 마이의 로그아웃 행(LogoutMenuButton)과 이용이 끝난 헬스장의 안내(UnavailableCenterNotice)가 같이 쓴다
 * 회원은 POST /api/logout, 트레이너는 POST /api/trainer/logout 이다
 * 이 기기로 받은 푸시 토큰이 있으면(앱에서 알림 권한을 받았을 때, AppPushNotifications) 로그아웃 API 앞에서 서버의 그 토큰을 지워 로그아웃한 기기로 푸시가 가지 않게 한다
 *   회원 DELETE /api/push-tokens, 트레이너 DELETE /api/trainer/push-tokens (15 프론트 연동 3). 웹 브라우저는 토큰이 없어 지우지 않는다
 * 로그인 화면으로 가면서 페이지를 새로 열어 받아 둔 쿼리도 같이 사라진다
 * guard: 로그아웃할 로그인 ('api' 회원 | 'trainer' 트레이너)
 */
export default function useLogoutMutation(guard = 'api', options) {
    const {logout} = useAuth(guard);
    const pushToken = useSelector(state => state.app.pushToken);

    return useMutation({
        mutationFn: async () => {
            if (pushToken) await GUARD_PUSH_TOKEN_API[guard].destroy({token: pushToken});
            return GUARD_AUTH_API[guard].logout();
        },
        onSuccess: () => logout(options),
    });
}
