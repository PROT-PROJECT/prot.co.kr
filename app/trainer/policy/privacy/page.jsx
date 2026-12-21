import TrainerPrivacyPolicy from "@/components/trainer/TrainerPrivacyPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <TrainerPrivacyPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
