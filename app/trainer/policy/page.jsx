import PolicyMenuScreen from "@/components/app/PolicyMenuScreen";
import {TRAINER_POLICY_PATH, TRAINER_PRIVACY_PATH} from "@/lib/util/constants";

// 트레이너앱 약관 및 정책 목록. 마이의 약관 및 정책 행에서 들어온다
const policies = [
    {label: '서비스 이용약관', href: `${TRAINER_POLICY_PATH}/terms`},
    {label: '개인정보 처리방침', href: TRAINER_PRIVACY_PATH},
    {label: '프로필 공개 및 개인정보 제3자 제공 동의', href: `${TRAINER_POLICY_PATH}/profile-sharing`},
    {label: '위치기반서비스 이용약관', href: `${TRAINER_POLICY_PATH}/location`},
    {label: '커뮤니티와 이용자 콘텐츠 운영정책', href: `${TRAINER_POLICY_PATH}/content`},
    {label: '마케팅 정보 수신 동의', href: `${TRAINER_POLICY_PATH}/marketing`},
    {label: '계정 삭제 안내', href: `${TRAINER_POLICY_PATH}/account-deletion`},
];

export default function Page() {
    return <PolicyMenuScreen fallbackHref="/trainer/mypage" policies={policies}/>;
}
