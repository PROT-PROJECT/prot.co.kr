import {Suspense} from "react";
import TrainerBoard from "@/components/owner/TrainerBoard";
import TrainerMetricCards from "@/components/owner/TrainerMetricCards";

export const metadata = {
    title: '트레이너 관리',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[30.17px] pb-[13.585px]">
            <TrainerMetricCards/>

            <Suspense fallback={null}>
                <TrainerBoard className="mt-[15.915px]"/>
            </Suspense>
        </div>
    );
}
