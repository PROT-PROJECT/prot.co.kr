import WorkoutHub from "@/components/user/WorkoutHub";
import {WorkoutScreenHeader} from "@/components/user/WorkoutScreenParts";

// 회원앱 나의 운동. Figma 수정본 운동 · 진행 중(860:17069), 다크(860:17192) 390x844 기준
// 홈 운동 시작 모달(1:7406)의 [운동 타이머 보기] 와 루틴 없이 시작한 운동의 홈 운동 타이머 카드가 이 화면으로 온다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 홈(1:5768)으로 간다
export default function Page() {
    return (
        <>
            <WorkoutScreenHeader title="나의 운동" fallbackHref="/home"/>
            <WorkoutHub/>
        </>
    );
}
