import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import LessonLibraryPicker from "@/components/trainer/LessonLibraryPicker";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={LESSON_RECORDS_PATH} isLibrary>
            <LessonLibraryPicker lessonId={params.lessonId}/>
        </ExerciseAddScreen>
    );
}
