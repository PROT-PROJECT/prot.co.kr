import UserTermsPolicy from "@/components/user/UserTermsPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <UserTermsPolicy fallbackHref={USER_POLICY_PATH}/>;
}
