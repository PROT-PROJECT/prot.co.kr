import ContentPolicy from "@/components/app/ContentPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <ContentPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
