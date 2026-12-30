import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import LoginLanding from "@/components/app/LoginLanding";
import TrainerLoggedOutNotice from "@/components/trainer/TrainerLoggedOutNotice";
import {TrainerLandingReset} from "@/components/trainer/TrainerSocialLinkParts";
import SocialLoginButtons, {LastPhoneLoginBadge} from "@/components/user/SocialLoginButtons";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 트레이너앱 로그인 첫 화면(LoginLanding). 로그인하지 않았으면 여기로 온다 (AUTH_GUARDS.trainer.loginPath)
// 토큰 쿠키가 있으면 홈으로 보낸다. 로그인한 뒤 뒤로가기로 이 화면이 다시 보이지 않게 한다
// 카카오, Apple 버튼은 회원앱 첫 화면과 같다. 휴대폰 버튼의 '최근 로그인' 표시는 그리지 않는다
export default async function Page({searchParams}) {
    const {tokenCookie, homePath} = AUTH_GUARDS.trainer;
    if ((await cookies()).has(tokenCookie)) redirect(homePath);
    const {redirect: redirectPath} = await searchParams;

    return (
        <TrainerLandingReset>
            <LoginLanding signUpPath="/trainer/sign-up" signInPath="/trainer/sign-in" redirect={redirectPath} phoneBadge={<LastPhoneLoginBadge/>}>
                <SocialLoginButtons trainer/>
            </LoginLanding>
            <TrainerLoggedOutNotice/>
        </TrainerLandingReset>
    );
}
