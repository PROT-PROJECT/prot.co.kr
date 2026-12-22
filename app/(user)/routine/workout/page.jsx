import {redirect} from "next/navigation";
import WorkoutProgress from "@/components/user/WorkoutProgress";
import {isNumeric} from "@/lib/util/utils";

// 회원앱 루틴 진행(운동 기록 화면). Figma 루틴 시작시_회원(1:7253), 다크(31:23128) 390x844 기준. 화면은 WorkoutProgress 가 그린다
// 루틴확인의 루틴 시작이 POST /api/workouts 로 돌려받은 운동 id 를 주소(workout_id)에 싣고 온다
// 새로고침해도 주소의 운동 id 로 진행 상황(GET /api/workouts/{id})을 다시 받아 지금 세트부터 이어서 한다
// 운동 id 없이 열면 시작할 루틴을 고르는 루틴확인(/routine) 으로 보낸다. 숫자가 아닌 값도 같다
//   workout_id=today 로 열면 GET /api/workouts/today(홈 뱃지의 오늘 운동 상태)가 불려 운동이 아닌 값을 받는다
export default async function Page(props) {
    const searchParams = await props.searchParams;
    if (!isNumeric(searchParams.workout_id)) redirect('/routine');

    return <WorkoutProgress workoutId={searchParams.workout_id}/>;
}
