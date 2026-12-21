import AppRealtimeMessages from "@/components/app/AppRealtimeMessages";
import OwnerBillingBanner from "@/components/owner/OwnerBillingBanner";
import OwnerGuideProvider from "@/components/owner/OwnerGuideProvider";
import OwnerSideNav from "@/components/owner/OwnerSideNav";
import OwnerTopBar from "@/components/owner/OwnerTopBar";
import OwnerUsageGuard from "@/components/owner/OwnerUsageGuard";
import OwnerUserSync from "@/components/owner/OwnerUserSync";

export default function OwnerConsoleLayout({children}) {
    return (
        <OwnerUserSync>
            <OwnerGuideProvider>
                <div className="flex min-h-screen">
                    <OwnerSideNav/>
                    <div className="flex min-w-0 flex-1 flex-col">
                        <OwnerTopBar/>
                        <OwnerBillingBanner/>
                        <OwnerUsageGuard>{children}</OwnerUsageGuard>
                    </div>
                </div>
                <AppRealtimeMessages guard="owner"/>
            </OwnerGuideProvider>
        </OwnerUserSync>
    );
}
