import {AUTH_GUARDS} from "@/lib/util/constants";
import {redirectByToken} from "@/lib/util/guardEntry";

// 트레이너앱 첫 주소(/trainer). 화면 없이 트레이너 토큰이 있으면 홈, 없으면 로그인으로 보낸다 (사용자 지시 11-26, redirectByToken)
// Figma 에 트레이너앱 온보딩과 스플래쉬가 없고 트레이너앱은 로그인 화면에서 시작한다 (퍼블리싱 결정 트레이너앱)
// 앱 빌드는 홈(/trainer/home)에서 시작해서(capacitor.config startPath), 이 주소는 브라우저로 /trainer 를 열 때 쓰인다
export default async function Page() {
    await redirectByToken(AUTH_GUARDS.trainer);
}
