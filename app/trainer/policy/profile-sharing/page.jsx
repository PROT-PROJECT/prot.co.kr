import TrainerProfileSharingPolicy from "@/components/trainer/TrainerProfileSharingPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 프로필 공개 및 개인정보 제공 동의
export default function Page() {
    return <TrainerProfileSharingPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
