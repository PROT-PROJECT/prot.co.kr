import TrainerProfileSharingPolicy from "@/components/trainer/TrainerProfileSharingPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <TrainerProfileSharingPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
