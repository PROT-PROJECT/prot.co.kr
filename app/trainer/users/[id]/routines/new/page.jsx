import {Suspense} from "react";
import RoutineForm from "@/components/trainer/RoutineForm";

export default async function Page(props) {
    const params = await props.params;
    return (
        <Suspense fallback={null}>
            <RoutineForm centerUserId={params.id}/>
        </Suspense>
    );
}
