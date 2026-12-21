import ExerciseAddScreen from "@/components/trainer/ExerciseAddScreen";
import RoutineLibraryPicker from "@/components/trainer/RoutineLibraryPicker";

export default async function Page(props) {
    const params = await props.params;
    return (
        <ExerciseAddScreen fallbackHref={`/trainer/users/${params.id}/routines/new`} isLibrary>
            <RoutineLibraryPicker centerUserId={params.id}/>
        </ExerciseAddScreen>
    );
}
