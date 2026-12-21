import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <LocationTermsPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
