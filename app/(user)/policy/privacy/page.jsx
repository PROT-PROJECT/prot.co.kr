import UserPrivacyPolicy from "@/components/user/UserPrivacyPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 개인정보 처리방침. 틀은 Figma 개인정보처리방침(1:4235), 다크(31:22212)이고 글은 Figma 의 예시 글 대신 실제 방침이다
export default function Page() {
    return <UserPrivacyPolicy fallbackHref={USER_POLICY_PATH}/>;
}
