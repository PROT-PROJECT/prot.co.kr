'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {badgeChipClassName, otherBadgeChipClassName, selectedBadgeChipClassName} from "@/components/trainer/trainerClassNames";
import {saveButtonClassName, sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";
import {FormatTrainerSpecialty, TrainerSpecialty} from "@/enums/types";
import {toggleEnumValue} from "@/lib/util/utils";

const specialties = Object.values(TrainerSpecialty);

export default function ProfileSpecialtySheet({selectedSpecialties, isOpen, onClose, onSave}) {
    const [draftSpecialties, setDraftSpecialties] = useState(selectedSpecialties);
    const titleId = useId();

    useEffect(() => {
        if (isOpen) setDraftSpecialties(selectedSpecialties);
    }, [isOpen, selectedSpecialties]);

    const toggleSpecialty = (specialty) => setDraftSpecialties(current => toggleEnumValue(current, specialty, specialties));

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="전문분야" titleId={titleId} description="회원이 분야별로 트레이너를 찾을 때 쓰여요. 여러 개 고를 수 있어요." onClose={onClose}/>

            <div role="group" aria-labelledby={titleId} className="mx-[22px] mt-[15.79px] flex flex-wrap gap-[6px]">
                {specialties.map(specialty => {
                    const isSelected = draftSpecialties.includes(specialty);
                    return (
                        <button key={specialty} type="button" aria-pressed={isSelected} onClick={() => toggleSpecialty(specialty)} className={`${badgeChipClassName} ${isSelected ? selectedBadgeChipClassName : otherBadgeChipClassName}`}>
                            {FormatTrainerSpecialty[specialty]}
                        </button>
                    );
                })}
            </div>

            <div className="px-[22px] pt-[20px] pb-[21.99px]">
                <button type="button" onClick={() => onSave(draftSpecialties)} className={`w-full ${saveButtonClassName}`}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
