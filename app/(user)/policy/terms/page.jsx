import UserTermsPolicy from "@/components/user/UserTermsPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 서비스 이용약관
export default function Page() {
    return <UserTermsPolicy fallbackHref={USER_POLICY_PATH}/>;
}
