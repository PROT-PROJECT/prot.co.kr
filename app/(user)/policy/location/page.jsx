import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 위치기반서비스 이용약관
export default function Page() {
    return <LocationTermsPolicy fallbackHref={USER_POLICY_PATH}/>;
}
