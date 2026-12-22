import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import RoutineLibraryPicker from "@/components/trainer/RoutineLibraryPicker";

// 트레이너앱 회원 일지 작성의 기구 라이브러리 (고객 요청 12-11, 정해야할것 09-A). Figma 에 화면이 없어 운동추가(1:12649) 틀에 제목만 바꿔 쓰고 센터 안내 줄은 두지 않는다 (ExerciseAddScreen)
// 회원 일지 작성의 + 기구 라이브러리에서 추가와 운동추가 목록 끝의 같은 버튼에서 들어온다. 목록과 이전으로, 추가하기는 ExerciseLibraryPicker, RoutineLibraryPicker 에 적었다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 회원 일지 작성으로 간다
export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={`/trainer/users/${params.id}/routines/new`} isLibrary>
            <RoutineLibraryPicker centerUserId={params.id}/>
        </ExerciseAddScreen>
    );
}
