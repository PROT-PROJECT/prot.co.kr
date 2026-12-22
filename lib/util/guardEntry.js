import {cookies} from "next/headers";
import {redirect} from "next/navigation";

/*
 * 화면 없이 갈 곳만 정하는 첫 주소(/trainer, /owner)에서 부른다 (서버 컴포넌트에서만 부른다. next/headers 를 써서 브라우저 코드에서는 못 쓴다)
 * guard: AUTH_GUARDS 의 가드. 그 가드의 토큰 쿠키가 있으면 홈(homePath), 없으면 로그인(loginPath)으로 보낸다 (사용자 지시 11-26)
 *   회원앱 첫 화면(/)이 저장된 토큰으로 스플래쉬와 온보딩을 나누는 것과 같은 기준이다. 토큰은 proxy 처럼 쿠키로 본다
 *   토큰이 만료됐으면 홈의 API 가 401 을 받는다. 트레이너앱은 홈 위에 세션 만료 모달을 띄우고 [로그인] 으로, 대표 웹은 바로 로그인으로 간다 (axiosInstance)
 *   회원앱 첫 화면은 만료 토큰이면 모달 없이 온보딩을 보여 줘서(Splash 의 skipRedirect) 이 경우만 다르다
 */
export const redirectByToken = async (guard) => {
    const cookieStore = await cookies();
    redirect(cookieStore.has(guard.tokenCookie) ? guard.homePath : guard.loginPath);
};
