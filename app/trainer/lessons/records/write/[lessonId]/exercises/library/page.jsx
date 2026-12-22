import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import LessonLibraryPicker from "@/components/trainer/LessonLibraryPicker";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

// 트레이너앱 지난 수업 일지 작성의 기구 라이브러리 (고객 요청 12-11, 정해야할것 09-A). 회원 일지 작성의 기구 라이브러리와 같은 화면이다 (ExerciseAddScreen)
// 운동추가 목록 끝의 + 기구 라이브러리에서 추가에서 들어온다. 목록과 이전으로, 추가하기는 ExerciseLibraryPicker, LessonLibraryPicker 에 적었다
// 뒤로가기는 수업 일지 작성으로 돌아가고, 기록이 없으면 지난 수업 기록 목록으로 간다 (수업 일지 작성 주소는 고른 수업 목록이 있어야 열린다)
export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={LESSON_RECORDS_PATH} isLibrary>
            <LessonLibraryPicker lessonId={params.lessonId}/>
        </ExerciseAddScreen>
    );
}
