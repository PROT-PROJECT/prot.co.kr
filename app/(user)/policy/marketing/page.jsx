import MarketingPolicy from "@/components/app/MarketingPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <MarketingPolicy fallbackHref={USER_POLICY_PATH}/>;
}
