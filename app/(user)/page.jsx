import {cookies} from "next/headers";
import LoginLanding from "@/components/app/LoginLanding";
import PendingLinkNotice from "@/components/user/PendingLinkNotice";
import SocialLoginButtons from "@/components/user/SocialLoginButtons";
import Splash from "@/components/user/Splash";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 회원앱 첫 화면이자 로그인 화면(LoginLanding). Figma 회원앱 흐름의 시작점이고, 로그인하지 않았으면 여기로 온다 (AUTH_GUARDS.api.loginPath)
// 저장된 회원 토큰이 있으면 스플래쉬(Splash)를 덮어 내 정보로 홈이나 센터 선택으로 보낸다. 토큰이 없으면 스플래쉬 없이 이 화면을 바로 보여 준다
//   토큰은 서버에서 쿠키로 본다. 브라우저에서 확인하면 토큰이 없는 사람에게도 하이드레이션 전까지 스플래쉬가 그려진다
export default async function Page({searchParams}) {
    const hasToken = (await cookies()).has(AUTH_GUARDS.api.tokenCookie);
    const {redirect} = await searchParams;

    return (
        <>
            <LoginLanding signUpPath="/sign-up" signInPath="/sign-in" redirect={redirect}>
                <PendingLinkNotice/>
                <SocialLoginButtons/>
            </LoginLanding>

            {hasToken && <Splash/>}
        </>
    );
}
