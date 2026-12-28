import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import OwnerPolicyDocument from "@/components/owner/OwnerPolicyDocument";
import source from "@/lib/policies/O01";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

export const metadata = {
    title: '파트너 서비스 이용약관',
};

export default function Page() {
    return (
        <OwnerPolicyDocument title="PROT 파트너 서비스 이용약관" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE}>
            <div className="mt-[24px]">
                <PolicyMarkdown source={source}/>
            </div>
        </OwnerPolicyDocument>
    );
}
