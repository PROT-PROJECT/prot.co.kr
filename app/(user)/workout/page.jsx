import WorkoutHub from "@/components/user/WorkoutHub";
import {WorkoutScreenHeader} from "@/components/user/WorkoutScreenParts";

export default function Page() {
    return (
        <>
            <WorkoutScreenHeader title="나의 운동" fallbackHref="/home"/>
            <WorkoutHub/>
        </>
    );
}
