import ContentPolicy from "@/components/app/ContentPolicy";
import {USER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <ContentPolicy fallbackHref={USER_POLICY_PATH}/>;
}
