import {Suspense} from "react";
import UserCouponBox from "@/components/user/UserCouponBox";
import NotificationCenterSwitch from "@/components/user/NotificationCenterSwitch";

export default async function Page(props) {
    const searchParams = await props.searchParams;
    return (
        <>
            <UserCouponBox tab={searchParams.tab}/>
            <Suspense fallback={null}>
                <NotificationCenterSwitch subject="coupon"/>
            </Suspense>
        </>
    );
}
