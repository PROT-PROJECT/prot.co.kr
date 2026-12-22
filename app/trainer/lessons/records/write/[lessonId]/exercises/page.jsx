import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import LessonExercisePicker from "@/components/trainer/LessonExercisePicker";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

// 트레이너앱 지난 수업 일지 작성의 운동 추가. Figma 에 지난 수업에 운동을 더하는 화면이 없어 회원 일지 작성의 운동추가(1:12649)를 그대로 쓴다 (사용자 지시 12-08, 정해야할것 트레이너-18)
// 수업 일지 작성의 [운동 추가]에서 들어온다. 화면 틀은 ExerciseAddScreen, 이전으로와 다음으로는 ExercisePicker, LessonExercisePicker 에 적었다
// 뒤로가기는 수업 일지 작성으로 돌아가고, 기록이 없으면 지난 수업 기록 목록으로 간다 (수업 일지 작성 주소는 고른 수업 목록이 있어야 열린다)
export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={LESSON_RECORDS_PATH}>
            <LessonExercisePicker lessonId={params.lessonId}/>
        </ExerciseAddScreen>
    );
}
