'use client';

import {useId} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";

export default function BookingDoneModal({isOpen, initial, trainerName, careerLabel, ptBookingId}) {
    const titleId = useId();
    const router = useRouter();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={() => router.replace('/home')}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title="예약 신청을 보냈어요">
                <span className="wrap-anywhere">{`${trainerName}가 신청을 확인하고 있어요.`}</span>
                <br/>
                승인되면 예약이 확정돼요.
            </StateModalHeading>

            <InitialInfoCard initial={initial} title={trainerName} description={careerLabel}/>

            <div className={stateModalButtonRowClassName}>
                <Link href={ptBookingId === null ? '/pt/requests' : `/pt/requests/${ptBookingId}`} replace className={`${modalButtonClassName} ${secondaryButtonClassName}`}>예약 내역</Link>
                <Link href="/home" replace className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</Link>
            </div>
        </CenterModal>
    );
}
