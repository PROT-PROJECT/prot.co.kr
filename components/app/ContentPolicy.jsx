'use client';

import {usePathname} from "next/navigation";
import PolicyDocument from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import memberSource from "@/lib/policies/M04";
import trainerSource from "@/lib/policies/T05";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

export const CONTENT_POLICY_TITLE = '커뮤니티와 이용자 콘텐츠 운영정책';

// 회원앱과 트레이너앱이 글이 달라 보고 있는 앱의 경로로 고른다. 가입 화면, 모달에 겹쳐 띄울 때도 같다
export default function ContentPolicy({fallbackHref, onClose}) {
    const source = usePathname().startsWith('/trainer') ? trainerSource : memberSource;

    return (
        <PolicyDocument title={CONTENT_POLICY_TITLE} effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}
