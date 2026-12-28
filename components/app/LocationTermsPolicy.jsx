'use client';

import {usePathname} from "next/navigation";
import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import memberSource from "@/lib/policies/M05";
import trainerSource from "@/lib/policies/T06";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

// 회원앱과 트레이너앱이 글이 달라 보고 있는 앱의 경로로 고른다. 가입 화면, 모달에 겹쳐 띄울 때도 같다
export default function LocationTermsPolicy({fallbackHref, onClose}) {
    const source = usePathname().startsWith('/trainer') ? trainerSource : memberSource;

    return (
        <PolicyDocument title="위치기반서비스 이용약관" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
