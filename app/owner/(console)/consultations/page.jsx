import {Suspense} from "react";
import ConsultationBoard, {ConsultationPeriodFilter} from "@/components/owner/ConsultationBoard";
import {PeriodRangeFilterSkeleton} from "@/components/owner/PeriodRangeFilter";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";

export const metadata = {
    title: '회원 상담 신청 내역',
};

export default function Page() {
    return (
        <div className="pb-[32px]">
            <div className="flex items-start justify-between gap-[12px] pt-[22px] pr-[27.56px] pl-[28.11px]">
                <div className="min-w-0">
                    <h1 className="text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 상담 신청 내역</h1>
                    <p className="mt-[1.56px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]"><OwnerCurrentCenterName separator=" "/>회원 앱에서 들어온 상담 신청 내역입니다.</p>
                </div>
                <Suspense fallback={<PeriodRangeFilterSkeleton className="mt-[8.84px] flex-none" periodLabelWidthClassName="w-[24px]"/>}>
                    <ConsultationPeriodFilter className="mt-[8.84px] flex-none"/>
                </Suspense>
            </div>

            <Suspense fallback={null}>
                <ConsultationBoard/>
            </Suspense>
        </div>
    );
}
