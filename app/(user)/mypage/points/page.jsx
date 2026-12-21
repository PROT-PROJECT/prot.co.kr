import {Suspense} from "react";
import PointHistoryScreen from "@/components/user/PointHistoryScreen";
import NotificationCenterSwitch from "@/components/user/NotificationCenterSwitch";

export default function Page() {
    return (
        <>
            <PointHistoryScreen/>
            <Suspense fallback={null}>
                <NotificationCenterSwitch subject="point"/>
            </Suspense>
        </>
    );
}
