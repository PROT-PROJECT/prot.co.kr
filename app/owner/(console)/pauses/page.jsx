import {Suspense} from "react";
import MembershipPauseBoard from "@/components/owner/MembershipPauseBoard";

export const metadata = {
    title: '휴회 관리',
};

export default function Page() {
    return (
        <div className="px-[28px] pt-[22px] pb-[32px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <h1 className="text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] font-extrabold">휴회 관리</h1>
            <Suspense fallback={null}>
                <MembershipPauseBoard/>
            </Suspense>
        </div>
    );
}
