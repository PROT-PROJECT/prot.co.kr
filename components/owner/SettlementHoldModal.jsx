'use client';

import {useId, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import {
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
} from "@/components/owner/ownerClassNames";

// lesson: 보류할 수업 (null 이면 닫힘), onHold(reason): 보류, onClose: 닫기
export default function SettlementHoldModal({lesson, isPending, onHold, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const reasonId = `${fieldId}-reason`;
    const [reason, setReason] = useState('');

    const close = () => {
        if (isPending) return;
        setReason('');
        onClose();
    };

    return (
        <CenterModal isOpen={lesson !== null} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>정산 보류</h2>
                <p className={modalDescriptionClassName}>{lesson === null ? '' : `${lesson.member_name}님 수업을 이번 정산에서 빼 둬요. 풀면 다시 들어가요.`}</p>
            </div>
            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={reasonId} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>보류 사유</label>
                <input id={reasonId} type="text" maxLength={200} value={reason} onChange={event => setReason(event.target.value)} className={`${modalInputClassName} px-[14px]`}/>
            </div>
            <div className={modalFooterClassName}>
                <button type="button" onClick={close} disabled={isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" onClick={() => {
                    onHold(reason.trim());
                    setReason('');
                }} disabled={isPending || reason.trim() === ''} className={modalSaveButtonClassName}>보류하기</button>
            </div>
        </CenterModal>
    );
}
