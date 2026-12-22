import AppNotificationBoard from "@/components/app/AppNotificationBoard";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 트레이너앱 알림. Figma 알림_트레이너(1:10847), 다크(31:27089) 390x844 기준
// 회원앱 알림_회원(1:6366)과 좌표, 색, 컴포넌트가 같고 문구만 달라서 같은 AppNotificationBoard 로 그리고, 값은 트레이너 알림 API 로 받는다 (15 화면별 API 50)
// 다가오는 일정 줄은 Figma 연결대로 그 수업 회원의 회원정보(1:11899, /trainer/users/{CenterUser id})로 간다. 알림 카드에는 연결이 없다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 홈(1:10657)으로 간다
// Figma 에서 지난 날 목록과 221.76px 떨어져 프레임 아래에 놓인 카드 3개(체크인, 프로모션, 커뮤니티)와 이번 주 제목은 회원앱과 같은 이유로 넣지 않았다 (퍼블리싱 결정.md 알림)
export default function Page() {
    return <AppNotificationBoard app="trainer" fallbackHref={AUTH_GUARDS.trainer.homePath}/>;
}
