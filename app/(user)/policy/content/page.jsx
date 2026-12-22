import ContentPolicy from "@/components/app/ContentPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 이용자 콘텐츠 운영정책
export default function Page() {
    return <ContentPolicy fallbackHref={USER_POLICY_PATH}/>;
}
