import {AUTH_GUARDS} from "@/lib/util/constants";
import {redirectByToken} from "@/lib/util/guardEntry";

// 대표 웹 첫 주소(/owner). 화면 없이 대표 토큰이 있으면 대시보드, 없으면 로그인으로 보낸다 (사용자 지시 11-26, redirectByToken)
export default async function Page() {
    await redirectByToken(AUTH_GUARDS.owner);
}
