import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import source from "@/lib/policies/T04";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

// fallbackHref, onClose: PolicyDocument 와 같다
export default function TrainerProfileSharingPolicy({fallbackHref, onClose}) {
    return (
        <PolicyDocument title="프로필 공개 및 개인정보 제3자 제공 동의" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
