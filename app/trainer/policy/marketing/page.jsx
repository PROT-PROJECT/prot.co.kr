import MarketingPolicy from "@/components/app/MarketingPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <MarketingPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
