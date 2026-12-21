import {redirect} from "next/navigation";
import WorkoutTypeRecord from "@/components/user/WorkoutTypeRecord";
import {WorkoutScreenHeader} from "@/components/user/WorkoutScreenParts";
import {isNumeric} from "@/lib/util/utils";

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
