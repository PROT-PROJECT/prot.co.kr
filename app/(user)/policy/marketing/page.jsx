import MarketingPolicy from "@/components/app/MarketingPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 마케팅 정보 수신 동의. 틀은 Figma 마케팅정보수신동의(1:4278), 다크(31:22255)이고 글은 Figma 의 예시 글 대신 실제 동의 내용이다
export default function Page() {
    return <MarketingPolicy fallbackHref={USER_POLICY_PATH}/>;
}
