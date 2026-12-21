import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <LocationTermsPolicy fallbackHref={USER_POLICY_PATH}/>;
}
