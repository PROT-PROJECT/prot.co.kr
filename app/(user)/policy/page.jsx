import PolicyMenuScreen from "@/components/app/PolicyMenuScreen";
import {USER_ACCOUNT_DELETION_PATH, USER_POLICY_PATH, USER_PRIVACY_PATH} from "@/lib/util/constants";

// 회원앱 약관 및 정책 목록. 마이의 약관 및 정책 행에서 들어온다
const policies = [
    {label: '서비스 이용약관', href: `${USER_POLICY_PATH}/terms`},
    {label: '개인정보 처리방침', href: USER_PRIVACY_PATH},
    {label: '위치기반서비스 이용약관', href: `${USER_POLICY_PATH}/location`},
    {label: '커뮤니티와 이용자 콘텐츠 운영정책', href: `${USER_POLICY_PATH}/content`},
    {label: '마케팅 정보 수신 동의', href: `${USER_POLICY_PATH}/marketing`},
    {label: '계정 삭제 안내', href: USER_ACCOUNT_DELETION_PATH},
];

export default function Page() {
    return <PolicyMenuScreen fallbackHref="/mypage" policies={policies}/>;
}
