import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import RoutineExercisePicker from "@/components/trainer/RoutineExercisePicker";

// 트레이너앱 운동 추가. Figma 운동추가_트레이너(1:12649), 다크(31:28663) 390x844 기준. 화면 틀은 ExerciseAddScreen 에 적었다
// 이 화면 묶음에는 Figma 연결이 없어서 섹션 제목(루틴추가 → 운동추가 → 세트추가)의 순서대로 잇는다. 회원 일지 작성의 + 운동 추가에서 들어온다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 회원 일지 작성으로 간다. 이전으로, 다음으로는 ExercisePicker, RoutineExercisePicker 에 적었다
export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={`/trainer/users/${params.id}/routines/new`}>
            <RoutineExercisePicker centerUserId={params.id}/>
        </ExerciseAddScreen>
    );
}
