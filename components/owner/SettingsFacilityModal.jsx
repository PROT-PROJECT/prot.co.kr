'use client';

import {useId, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {
    borderColorClassName,
    captionClassName,
    errorTextClassName,
    modalCancelButtonClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalSaveButtonClassName,
    primaryTextClassName,
} from "@/components/owner/ownerClassNames";

const facilityNameMaxLength = 20;

export default function SettingsFacilityModal({isOpen, onClose, facilities, onAdd}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const nameId = `${fieldId}-name`;
    const errorId = `${fieldId}-error`;
    const [facilityName, setFacilityName] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setFacilityName('');
    }
    const trimmedName = facilityName.trim();
    const isDuplicate = isOpen && facilities.some(facility => facility.toLowerCase() === trimmedName.toLowerCase());
    const canAdd = trimmedName !== '' && !isDuplicate;

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[360px] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1.717px_3.434px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <h2 id={titleId} className={`h-[72.27px] truncate border-b-[0.981px] pt-[23.28px] pr-[21.28px] pl-[21.28px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${borderColorClassName} ${primaryTextClassName}`}>
                편의시설 추가
            </h2>

            <form
                onSubmit={event => {
                    event.preventDefault();
                    if (isOpen && canAdd) onAdd(trimmedName);
                }}
            >
                <div className="px-[21.28px]">
                    <label htmlFor={nameId} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>시설 이름</label>
                    <input
                        id={nameId}
                        type="text"
                        autoComplete="off"
                        maxLength={facilityNameMaxLength}
                        placeholder="예) 수건 제공"
                        value={facilityName}
                        onChange={event => setFacilityName(event.target.value)}
                        aria-invalid={isDuplicate}
                        aria-describedby={isDuplicate ? errorId : undefined}
                        className={`px-[11.863px] ${isDuplicate ? modalInvalidInputClassName : modalInputClassName}`}
                    />
                    {isDuplicate && (
                        <p id={errorId} className={`mt-[8px] font-normal ${captionClassName} ${errorTextClassName}`}>이미 추가된 시설이에요</p>
                    )}
                </div>

                <div className={`mt-[22.006px] flex h-[71.29px] items-start justify-end gap-[var(--prot-shared-itemspacing-10,10px)] border-t-[0.981px] bg-[var(--prot-color-supporting-fafbfd)] pt-[14.62px] pr-[21.65px] dark:bg-[var(--prot-dark-background-secondary)] ${borderColorClassName}`}>
                    <button type="button" onClick={onClose} className={modalCancelButtonClassName}>
                        취소
                    </button>
                    <button type="submit" disabled={!canAdd} className={modalSaveButtonClassName}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        추가
                    </button>
                </div>
            </form>
        </CenterModal>
    );
}
