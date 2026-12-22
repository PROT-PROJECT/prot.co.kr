import TrainerPrivacyPolicy from "@/components/trainer/TrainerPrivacyPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 개인정보 처리방침
export default function Page() {
    return <TrainerPrivacyPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
