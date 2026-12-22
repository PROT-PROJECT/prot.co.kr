import ContentPolicy from "@/components/app/ContentPolicy";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 이용자 콘텐츠 운영정책
export default function Page() {
    return <ContentPolicy fallbackHref={TRAINER_POLICY_PATH}/>;
}
