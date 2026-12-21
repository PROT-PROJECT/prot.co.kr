import {Suspense} from "react";
import PaymentBoard from "@/components/owner/PaymentBoard";
import PaymentSummarySection from "@/components/owner/PaymentSummarySection";

export const metadata = {
    title: '결제 내역',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[23.915px] pb-[83.91px]">
            <PaymentSummarySection/>

            <Suspense fallback={null}>
                <PaymentBoard className="mt-[32.755px]"/>
            </Suspense>
        </div>
    );
}
