import TrainerTermsPolicy from "@/components/trainer/TrainerTermsPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 서비스 이용약관
export default function Page() {
    return <TrainerTermsPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
