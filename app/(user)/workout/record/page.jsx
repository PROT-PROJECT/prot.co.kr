import {redirect} from "next/navigation";
import WorkoutTypeRecord from "@/components/user/WorkoutTypeRecord";
import {WorkoutScreenHeader} from "@/components/user/WorkoutScreenParts";
import {isNumeric} from "@/lib/util/utils";

// 회원앱 운동 기록. Figma 수정본 운동 기록 · 부위·유형 선택(860:17030), 다크(860:17153) 390x844 기준
// 홈 운동 타이머 카드, 나의 운동, 루틴 진행 머리줄의 [운동 종료] 와 루틴의 마지막 세트 완료가 운동 id 를 주소(workout_id)에 싣고 온다
// 뒤로가기는 Figma 대로 이전 화면으로 돌아가고(운동은 끝나지 않는다), 기록이 없으면 홈으로 간다. 운동 id 가 없거나 숫자가 아니면 홈으로 보낸다
export default async function Page(props) {
    const searchParams = await props.searchParams;
    if (!isNumeric(searchParams.workout_id)) redirect('/home');

    return (
        <>
            <WorkoutScreenHeader title="운동 기록" fallbackHref="/home"/>
            <WorkoutTypeRecord workoutId={searchParams.workout_id}/>
        </>
    );
}
