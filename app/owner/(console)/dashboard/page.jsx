import {Suspense} from "react";
import {cookies} from "next/headers";
import DashboardKpiSection from "@/components/owner/DashboardKpiSection";
import DashboardRequestTabsCard from "@/components/owner/DashboardRequestTabsCard";
import DashboardTimetableCard from "@/components/owner/DashboardTimetableCard";
import DashboardJournalCard from "@/components/owner/DashboardJournalCard";
import DashboardStartGuideCard from "@/components/owner/DashboardStartGuideCard";
import HydratedOnly from "@/components/app/HydratedOnly";
import InquiryPanel from "@/components/owner/InquiryPanel";
import {startGuideShownCookieName} from "@/components/owner/ownerStartGuide";

export const metadata = {
    title: '대시보드',
};

export default async function OwnerDashboardPage() {
    const cookieStore = await cookies();
    const wasStartGuideShown = cookieStore.has(startGuideShownCookieName);

    return (
        <>
            <div className="pt-[30.84px] pb-[28px]">
                <DashboardStartGuideCard wasShown={wasStartGuideShown}/>
                <DashboardKpiSection/>

                <div className="mt-[17.66px] px-[28px]">
                    <div className="grid grid-cols-2 gap-[14px]">
                        <DashboardRequestTabsCard/>
                        <DashboardTimetableCard/>
                    </div>

                    <div className="mt-[24px] grid grid-cols-2 gap-[14px]">
                        <div className="col-start-2 min-w-0">
                            <DashboardJournalCard/>
                        </div>
                    </div>
                </div>
            </div>

            <Suspense fallback={null}>
                <HydratedOnly>
                    <InquiryPanel/>
                </HydratedOnly>
            </Suspense>
        </>
    );
}
