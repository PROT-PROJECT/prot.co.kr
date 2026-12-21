import RetryErrorNotice from "@/components/app/RetryErrorNotice";
import {AUTH_GUARDS} from "@/lib/util/constants";

export default function Page() {
    return <RetryErrorNotice homePath={AUTH_GUARDS.trainer.homePath}/>;
}
