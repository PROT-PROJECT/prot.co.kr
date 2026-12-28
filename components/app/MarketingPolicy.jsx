'use client';

import {usePathname} from "next/navigation";
import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import memberSource from "@/lib/policies/M06";
import trainerSource from "@/lib/policies/T07";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

export const MARKETING_POLICY_TITLE = '마케팅 정보 수신 동의';

// 회원앱과 트레이너앱이 글이 달라 보고 있는 앱의 경로로 고른다. 가입 화면, 모달에 겹쳐 띄울 때도 같다
export default function MarketingPolicy({fallbackHref, onClose}) {
    const source = usePathname().startsWith('/trainer') ? trainerSource : memberSource;

    return (
        <PolicyDocument title={MARKETING_POLICY_TITLE} effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
