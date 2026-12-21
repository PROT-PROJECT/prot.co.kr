'use client';

import {useEffect} from "react";
import {usePathname, useRouter} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import {hasNoBilling} from "@/components/owner/ownerBilling";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";
import {OWNER_BILLING_PATH, OWNER_DASHBOARD_PATH, OWNER_PAYMENT_REQUIRED_EVENT} from "@/lib/util/constants";

export default function OwnerUsageGuard({children}) {
    const router = useRouter();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const {data: center} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    const isBillingPage = pathname === OWNER_BILLING_PATH;

    useEffect(() => {
        const refetchCenter = () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}, {cancelRefetch: false});

        window.addEventListener(OWNER_PAYMENT_REQUIRED_EVENT, refetchCenter);

        return () => window.removeEventListener(OWNER_PAYMENT_REQUIRED_EVENT, refetchCenter);
    }, [queryClient]);

    let redirectPath = null;
    if (center !== undefined && center.is_usable === 0 && !isBillingPage) redirectPath = OWNER_BILLING_PATH;
    if (center !== undefined && isBillingPage && hasNoBilling(center.subscription)) redirectPath = OWNER_DASHBOARD_PATH;

    useEffect(() => {
        if (redirectPath !== null) router.replace(redirectPath);
    }, [redirectPath, router]);

    return (
        <main className={isCenterUsable === null ? 'pointer-events-none min-w-0 flex-1 opacity-0' : 'min-w-0 flex-1'}>
            {redirectPath === null ? children : null}
        </main>
    );
}
