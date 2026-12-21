'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ownerPointsApi from "@/lib/api/owner/ownerPointsApi";
import {extractNumber, formatNumber, formatPoint, limitString} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    dialogTitleClassName,
    errorTextClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
    placeholderClassName,
    secondaryTextClassName,
    surfaceClassName,
    tertiaryTextClassName,
    textareaClassName,
} from "@/components/owner/ownerClassNames";

const adjustTypes = {
    earn: 'earn',
    deduct: 'deduct',
};

const adjustTypeOptions = [
    {key: adjustTypes.earn, label: '적립'},
    {key: adjustTypes.deduct, label: '차감'},
];

const adjustMaxPoint = 1000000;
const memoMaxLength = 100;
const pointMaxLength = String(adjustMaxPoint).length;

const selectedTypeClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-8)] text-[color:var(--prot-color-text-accent-contrast)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const typeClassName = `flex h-[44.018px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[rgba(245,67,54,0.4)] ${bodySmallClassName}`;

const getPointError = (point, isDeduct, balance) => {
    if (point > adjustMaxPoint) return `한 번에 ${formatPoint(adjustMaxPoint)}까지 조정할 수 있어요`;
    if (isDeduct && point > balance) return `보유 포인트(${formatPoint(balance)})까지 차감할 수 있어요`;

    return null;
};

export default function PointAdjustModal({centerUser, isOpen, onClose, onAdjusted}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const typeLabelId = `${fieldId}-type`;
    const pointId = `${fieldId}-point`;
    const memoId = `${fieldId}-memo`;
    const queryClient = useQueryClient();
    const [adjustType, setAdjustType] = useState(adjustTypes.earn);
    const [pointText, setPointText] = useState('');
    const [memo, setMemo] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setAdjustType(adjustTypes.earn);
            setPointText('');
            setMemo('');
        }
    }

    const isDeduct = adjustType === adjustTypes.deduct;
    const point = Number(pointText);
    const pointError = centerUser === null ? null : getPointError(point, isDeduct, centerUser.point_balance);

    const adjustMutation = useMutation({
        mutationFn: () => ownerPointsApi.adjust({center_user_id: centerUser.id, point: isDeduct ? -point : point, memo: memo.trim()}).then(response => response.data.data),
        onSuccess: async result => {
            await queryClient.invalidateQueries({queryKey: ['owner', 'points']});
            onAdjusted(centerUser.id, result.point_balance);
            onClose();
        },
    });
    const canAdjust = centerUser !== null && point >= 1 && pointError === null && memo.trim() !== '' && !adjustMutation.isPending;

    const closeModal = () => {
        if (!adjustMutation.isPending) onClose();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>포인트 조정</h2>
                <p className={modalDescriptionClassName}>{centerUser === null ? '' : `${centerUser.name}님의 보유 포인트 ${formatPoint(centerUser.point_balance)}`}</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <p id={typeLabelId} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>구분</p>
                <div role="radiogroup" aria-labelledby={typeLabelId} className="mt-[4.29px] grid grid-cols-2 gap-[8px]">
                    {adjustTypeOptions.map(option => (
                        <label key={option.key} className={`${typeClassName} ${adjustType === option.key ? selectedTypeClassName : `${borderColorClassName} ${surfaceClassName} ${secondaryTextClassName}`}`}>
                            <input type="radio" name={`${fieldId}-type`} value={option.key} checked={adjustType === option.key} onChange={() => setAdjustType(option.key)} className="sr-only"/>
                            {option.label}
                        </label>
                    ))}
                </div>

                <label htmlFor={pointId} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>{isDeduct ? '차감할 포인트' : '적립할 포인트'}</label>
                <div className="relative">
                    <input
                        id={pointId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-invalid={pointError !== null}
                        aria-describedby={pointError === null ? undefined : `${pointId}-error`}
                        value={pointText === '' ? '' : formatNumber(pointText)}
                        onChange={event => setPointText(limitString(extractNumber(event.target.value), pointMaxLength))}
                        className={`pr-[39.487px] pl-[11.863px] ${pointError === null ? modalInputClassName : modalInvalidInputClassName}`}
                    />
                    <span className={`right-[10.487px] ${modalUnitClassName}`}>P</span>
                </div>
                {pointError !== null && <p id={`${pointId}-error`} className={`mt-[4px] font-semibold ${captionClassName} ${errorTextClassName}`}>{pointError}</p>}

                <div className="mt-[13.022px] flex items-start justify-between gap-[12px]">
                    <label htmlFor={memoId} className={modalFieldLabelClassName}>조정 사유</label>
                    <span className={`flex-none font-medium whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${memo.length} / ${memoMaxLength}`}</span>
                </div>
                <textarea
                    id={memoId}
                    value={memo}
                    maxLength={memoMaxLength}
                    onChange={event => setMemo(event.target.value)}
                    placeholder="조정 사유를 입력해주세요"
                    aria-describedby={`${memoId}-notice`}
                    className={`mt-[4.29px] ${textareaClassName} ${placeholderClassName}`}
                />
                <p id={`${memoId}-notice`} className={`mt-[6px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>조정 사유는 회원앱 포인트 내역에 &apos;직원 조정: 사유&apos;로 표시돼요.</p>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={adjustMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={() => adjustMutation.mutate()} disabled={!canAdjust} className={modalSaveButtonClassName}>
                    조정하기
                </button>
            </div>
        </CenterModal>
    );
}
