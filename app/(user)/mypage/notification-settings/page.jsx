import NotificationSettingsScreen from "@/components/app/NotificationSettingsScreen";

// 회원앱 알림 설정. Figma 알림설정_회원(1:5308), 다크 알림설정_회원(31:25847). 화면은 트레이너앱과 같이 쓰는 NotificationSettingsScreen 이 그린다
// 항목 카드는 트레이너앱과 같이 쓰는 NotificationSettingList 가 회원 알림 설정 API 로 그린다
// 뒤로가기는 Figma 연결대로 마이(1:5194)로 돌아가고, 기록이 없으면 /mypage 로 간다
export default function Page() {
    return (
        <NotificationSettingsScreen fallbackHref="/mypage" variant="user"/>
    );
}
