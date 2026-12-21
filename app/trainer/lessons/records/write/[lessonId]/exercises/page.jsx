import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import LessonExercisePicker from "@/components/trainer/LessonExercisePicker";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={LESSON_RECORDS_PATH}>
            <LessonExercisePicker lessonId={params.lessonId}/>
        </ExerciseAddScreen>
    );
}
