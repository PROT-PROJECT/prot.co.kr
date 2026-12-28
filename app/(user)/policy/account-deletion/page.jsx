import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import source from "@/lib/policies/M03";
import {REVIEWED_POLICY_EFFECTIVE_DATE, USER_POLICY_PATH} from "@/lib/util/constants";

// 회원앱 계정 삭제 안내. 구글 플레이 회원앱(프로티) 데이터 보안에 적는 계정 삭제 주소다
export default function Page() {
    return (
        <PolicyDocument title="계정 삭제 안내" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={USER_POLICY_PATH}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
