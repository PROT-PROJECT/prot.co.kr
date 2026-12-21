import {redirect} from "next/navigation";
import WorkoutProgress from "@/components/user/WorkoutProgress";
import {isNumeric} from "@/lib/util/utils";

export default async function Page(props) {
    const searchParams = await props.searchParams;
    if (!isNumeric(searchParams.workout_id)) redirect('/routine');

    return <WorkoutProgress workoutId={searchParams.workout_id}/>;
}
