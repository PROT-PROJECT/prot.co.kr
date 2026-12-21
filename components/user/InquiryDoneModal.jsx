'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DoneCheckBadge, InitialInfoCard, modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {getNameInitial} from "@/lib/util/utils";

export default function InquiryDoneModal({isOpen, onClose, center}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={stateModalPanelClassName}
        >
            <DoneCheckBadge/>
            <StateModalHeading titleId={titleId} title="접수 완료!">1~2 영업일 이내로 답변해드릴게요!</StateModalHeading>

            {center !== null && <InitialInfoCard initial={getNameInitial(center.name)} title={center.name} description={center.address}/>}

            <div className={stateModalButtonRowClassName}>
                <Link href="/mypage/inquiry/history" replace className={`${modalButtonClassName} ${secondaryButtonClassName}`}>내역 보기</Link>
                <button type="button" onClick={onClose} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
            </div>
        </CenterModal>
    );
}
