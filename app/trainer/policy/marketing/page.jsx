import MarketingPolicy from "@/components/app/MarketingPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 마케팅 정보 수신 동의
export default function Page() {
    return <MarketingPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
