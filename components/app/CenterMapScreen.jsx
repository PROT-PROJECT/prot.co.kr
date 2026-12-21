import {Suspense} from "react";
import CenterMapArea from "@/components/app/CenterMapArea";
import CenterMapCard, {CenterMapCardView} from "@/components/app/CenterMapCard";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";

export default function CenterMapScreen({fallbackHref, selectHref, flowPath}) {
    return (
        <div className="px-[20px] pt-[20px]">
            <SignUpStepHeader title="센터 선택" fallbackHref={fallbackHref}/>

            <CenterMapArea/>

            <Suspense fallback={<CenterMapCardView fallbackHref={fallbackHref}/>}>
                <CenterMapCard fallbackHref={fallbackHref} selectHref={selectHref} flowPath={flowPath}/>
            </Suspense>
        </div>
    );
}
