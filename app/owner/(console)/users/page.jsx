import {Suspense} from "react";
import UserBoard from "@/components/owner/UserBoard";
import UserMetricCards from "@/components/owner/UserMetricCards";

export const metadata = {
    title: '회원 관리',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[30.17px] pb-[13.585px]">
            <UserMetricCards/>

            <Suspense fallback={null}>
                <UserBoard className="mt-[15.915px]"/>
            </Suspense>
        </div>
    );
}
