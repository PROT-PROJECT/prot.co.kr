'use client';

import {useId, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    placeholderClassName,
    secondaryTextClassName,
    textareaClassName,
} from "@/components/owner/ownerClassNames";

// 상담 결과 입력 모달. '상담 완료'를 누르면 한 번 뜨고, '나중에 입력'으로 닫은 뒤에는 상담 패널의 '결과 입력'으로 다시 연다
// Figma 에 시안이 없어 상담 반려 모달(ConsultationRejectModal)의 틀을 그대로 쓴 예비 시안이다

const resultMaxLength = 1000;

// initialResult: 이미 적은 결과 (없으면 null), onSave: 저장 (쓴 글을 넘긴다), onClose: 나중에 입력, 취소
export default function ConsultationResultModal({isOpen, isPending, initialResult, onClose, onSave}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const resultId = `${fieldId}-result`;
    const [result, setResult] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setResult(initialResult ?? '');
    }
    const canSave = result.trim() !== '';

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={isPending ? undefined : onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>상담 결과를 기록할까요?</h2>
                <p className={modalDescriptionClassName}>지금 입력하기 어려우면 상담 내역에서 나중에 작성할 수 있어요.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <div className="mt-[19.006px] flex items-start justify-between gap-[12px]">
                    <label htmlFor={resultId} className={modalFieldLabelClassName}>상담 결과 (회원도 볼 수 있어요)</label>
                    <span className={`flex-none font-medium whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${result.length} / ${resultMaxLength}`}</span>
                </div>
                <textarea
                    id={resultId}
                    value={result}
                    maxLength={resultMaxLength}
                    onChange={event => setResult(event.target.value)}
                    placeholder="상담 결과를 입력하세요"
                    className={`mt-[4.29px] ${textareaClassName} ${placeholderClassName}`}
                />
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    {initialResult === null ? '나중에 입력' : '취소'}
                </button>
                <button type="button" disabled={!canSave || isPending} onClick={() => onSave(result.trim())} className={`${modalSaveButtonClassName} disabled:cursor-default disabled:opacity-40`}>
                    결과 저장
                </button>
            </div>
        </CenterModal>
    );
}
