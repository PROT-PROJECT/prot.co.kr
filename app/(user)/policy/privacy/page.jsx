import UserPrivacyPolicy from "@/components/user/UserPrivacyPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <UserPrivacyPolicy fallbackHref={USER_POLICY_PATH}/>;
}
