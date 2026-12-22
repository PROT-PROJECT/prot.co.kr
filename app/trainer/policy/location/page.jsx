import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 위치기반서비스 이용약관
export default function Page() {
    return <LocationTermsPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
