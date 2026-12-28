import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import source from "@/lib/policies/T03";
import {REVIEWED_POLICY_EFFECTIVE_DATE, TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 계정 삭제 안내. 구글 플레이 트레이너앱(프로티 트레이너) 데이터 보안에 적는 계정 삭제 주소다
export default function Page() {
    return (
        <PolicyDocument title="계정 삭제 안내" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={TRAINER_POLICY_PATH}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
