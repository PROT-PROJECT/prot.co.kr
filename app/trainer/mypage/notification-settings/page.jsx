import NotificationSettingsScreen from "@/components/app/NotificationSettingsScreen";

// 트레이너앱 알림 설정. Figma 알림설정_트레이너(1:8605), 다크 알림설정_트레이너(31:31781)
// 회원앱 알림 설정(1:5308)과 같은 시안이라 NotificationSettingsScreen 을 같이 쓰고, 항목 카드는 회원앱과 같이 쓰는 NotificationSettingList 가 트레이너 알림 설정 API 로 그린다 (PT 예약 알림)
// 뒤로가기는 Figma 연결이 없다. 이 화면으로 들어오는 연결은 마이(1:8441)의 알림 설정뿐이라, 기록이 없으면 /trainer/mypage 로 간다
export default function Page() {
    return (
        <NotificationSettingsScreen fallbackHref="/trainer/mypage" variant="trainer"/>
    );
}
