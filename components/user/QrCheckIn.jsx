'use client';

import {useEffect, useRef, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import CheckInActionCard, {checkInActionButtonClassName} from "@/components/user/CheckInActionCard";
import {useCheckInResultModals} from "@/components/user/CheckInResultModals";
import QrScanSheet from "@/components/user/QrScanSheet";
import useCheckIn from "@/hooks/useCheckIn";
import {CHECK_IN_CODE_PARAM} from "@/lib/util/constants";

export default function QrCheckIn({checkInCode, isShown, isApp}) {
    const router = useRouter();
    const pathname = usePathname();
    const [isScanOpen, setIsScanOpen] = useState(false);
    const hasSentLinkCodeRef = useRef(false);

    const {showCheckedIn, showNoMembership, resultModals} = useCheckInResultModals();
    const {checkIn, isPending} = useCheckIn({onCheckedIn: showCheckedIn, onNoMembership: showNoMembership});

    useEffect(() => {
        if (typeof checkInCode !== 'string' || hasSentLinkCodeRef.current) return;
        hasSentLinkCodeRef.current = true;

        checkIn({check_in_code: checkInCode});

        const searchParams = new URLSearchParams(window.location.search);
        searchParams.delete(CHECK_IN_CODE_PARAM);
        const query = searchParams.toString();
        router.replace(query === '' ? pathname : `${pathname}?${query}`, {scroll: false});
    }, [checkInCode, checkIn, pathname, router]);

    const handleScan = (scannedCode) => {
        setIsScanOpen(false);
        checkIn({check_in_code: scannedCode});
    };

    return (
        <>
            {isShown && (
                <CheckInActionCard title="QR 체크인" description="헬스장에 붙어있는 체크인 QR 코드를 찍으면 출석돼요.">
                    <button type="button" disabled={isPending} aria-haspopup="dialog" aria-expanded={isScanOpen} onClick={() => setIsScanOpen(true)} className={checkInActionButtonClassName}>
                        QR 코드 찍기
                    </button>
                </CheckInActionCard>
            )}

            <QrScanSheet isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} onScan={handleScan} isApp={isApp}/>
            {resultModals}
        </>
    );
}
