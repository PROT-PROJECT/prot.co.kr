'use client';

import {useId, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import {
    bodySmallClassName,
    dialogTitleClassName,
    labelSmallClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalTitleBarClassName,
    placeholderClassName,
    secondaryTextClassName,
    textareaClassName,
} from "@/components/owner/ownerClassNames";

const reasonMaxLength = 200;

export default function ConsultationRejectModal({userName, isOpen, isPending, onClose, onReject}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const reasonId = `${fieldId}-reason`;
    const [reason, setReason] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setReason('');
    }
    const canReject = reason.trim() !== '';

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>상담 반려</h2>
                <p className={modalDescriptionClassName}>{userName}님께 반려 사유를 알려 드려요.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <div className="mt-[19.006px] flex items-start justify-between gap-[12px]">
                    <label htmlFor={reasonId} className={modalFieldLabelClassName}>반려 사유</label>
                    <span className={`flex-none font-medium whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${reason.length} / ${reasonMaxLength}`}</span>
                </div>
                <textarea
                    id={reasonId}
                    value={reason}
                    maxLength={reasonMaxLength}
                    onChange={event => setReason(event.target.value)}
                    placeholder="반려 사유를 입력하세요"
                    className={`mt-[4.29px] ${textareaClassName} ${placeholderClassName}`}
                />
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button
                    type="button"
                    disabled={!canReject || isPending}
                    onClick={() => onReject(reason.trim())}
                    className={`flex h-[40.018px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]`}
                >
                    반려하기
                </button>
            </div>
        </CenterModal>
    );
}
