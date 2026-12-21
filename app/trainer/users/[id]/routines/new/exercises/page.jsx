import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import RoutineExercisePicker from "@/components/trainer/RoutineExercisePicker";

export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={`/trainer/users/${params.id}/routines/new`}>
            <RoutineExercisePicker centerUserId={params.id}/>
        </ExerciseAddScreen>
    );
}
