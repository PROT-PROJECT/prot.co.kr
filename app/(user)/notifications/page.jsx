import AppNotificationBoard from "@/components/app/AppNotificationBoard";

// 회원앱 알림. Figma 알림_회원(1:6366), 다크(31:25507) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 머리줄, 칩, 다가오는 일정, 알림 카드 모양은 트레이너앱 알림과 같이 쓰는 NotificationBoard 부품이 그리고, 값은 AppNotificationBoard 가 회원 알림 API 로 받는다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 홈(1:5768, Figma 연결 대상)으로 간다
// Figma 프로토타입에 이 화면의 다른 연결은 없어서 알림 카드는 동작이 없다. 다가오는 일정은 같은 카드가 있는 마이피티(/pt)로 간다 (사용자 지시 11-23)
// Figma 에서 지난 날 목록과 221.76px 떨어져 프레임 아래에 놓인 카드 3개(체크인, 프로모션, 커뮤니티)와 이번 주 제목은 넣지 않았다 (퍼블리싱 결정.md)
export default function Page() {
    return <AppNotificationBoard app="user" fallbackHref="/home"/>;
}
