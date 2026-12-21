import AppNotificationBoard from "@/components/app/AppNotificationBoard";
import {AUTH_GUARDS} from "@/lib/util/constants";

export default function Page() {
    return <AppNotificationBoard app="trainer" fallbackHref={AUTH_GUARDS.trainer.homePath}/>;
}
