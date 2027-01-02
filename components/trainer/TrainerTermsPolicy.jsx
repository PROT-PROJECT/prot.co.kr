import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import source from "@/lib/policies/T01";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

// fallbackHref, onClose: PolicyDocument 와 같다
export default function TrainerTermsPolicy({fallbackHref, onClose}) {
    return (
        <PolicyDocument title="서비스 이용약관" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
