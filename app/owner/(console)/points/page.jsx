import {Suspense} from "react";
import PointCouponTabs from "@/components/owner/PointCouponTabs";

export const metadata = {
    title: '포인트/쿠폰',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[22.019px] pb-[40px]">
            <h1 className="w-fit font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                포인트/쿠폰
            </h1>

            <Suspense fallback={null}>
                <PointCouponTabs/>
            </Suspense>
        </div>
    );
}
