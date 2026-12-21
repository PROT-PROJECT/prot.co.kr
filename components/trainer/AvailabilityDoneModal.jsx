'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {formatMonthDayWeekday, getNameInitial} from "@/lib/util/utils";

export default function AvailabilityDoneModal({isOpen, onConfirm, availability}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onConfirm}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title="등록 완료!">
                {availability !== null && `${formatMonthDayWeekday(availability.started_on)} ${availability.start_time}-${availability.end_time} 으로 등록했어요`}
            </StateModalHeading>

            {availability !== null && <InitialInfoCard initial={getNameInitial(availability.center.name)} title={availability.center.name} description={availability.center.address}/>}

            <div className={stateModalButtonRowClassName}>
                <Link href="/trainer/schedule/all" className={`${modalButtonClassName} ${secondaryButtonClassName}`}>전체 일정</Link>
                <button type="button" onClick={onConfirm} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
            </div>
        </CenterModal>
    );
}
