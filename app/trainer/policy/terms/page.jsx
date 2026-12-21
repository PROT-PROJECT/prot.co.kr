import TrainerTermsPolicy from "@/components/trainer/TrainerTermsPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

export default function Page() {
    return <TrainerTermsPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
