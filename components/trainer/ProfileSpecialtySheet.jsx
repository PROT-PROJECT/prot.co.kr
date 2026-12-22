'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {badgeChipClassName, otherBadgeChipClassName, selectedBadgeChipClassName} from "@/components/trainer/trainerClassNames";
import {saveButtonClassName, sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";
import {FormatTrainerSpecialty, TrainerSpecialty} from "@/enums/types";
import {toggleEnumValue} from "@/lib/util/utils";

// 트레이너 프로필 편집의 전문분야 바텀시트 (정해야할것 확정된 것 06-1)
// Figma 에 없어서 경력(1:8949), 자격증(1:8908) 시트와 같은 틀(손잡이, 제목, 닫기 X, 안내 문구, 저장하기)로 만들었다. 칩은 운동 추가 부위 칩과 같은 PROT / Badge 다
// 프로필 편집의 전문분야 행이 띄운다. 손잡이, X 로 닫고 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet). 닫기로 닫으면 반영하지 않는다
// 칩은 TrainerSpecialty 값을 모두 enum 순서로 둔다 (회원앱 분야 칩, 검색필터와 같은 순서). 여러 개를 고를 수 있고 고른 칩을 다시 누르면 풀린다
// 저장하기는 고른 분야를 프로필 편집 전문분야 행에 반영하고 닫는다. 하나도 고르지 않고 저장하면 전문분야를 비운다

const specialties = Object.values(TrainerSpecialty);

// selectedSpecialties: 지금 전문분야 행에 반영된 분야 (TrainerSpecialty 값 배열, 없으면 빈 배열)
// isOpen: 열림 여부, onClose: 닫기, onSave: 저장하기 (고른 분야 배열을 넘긴다)
export default function ProfileSpecialtySheet({selectedSpecialties, isOpen, onClose, onSave}) {
    const [draftSpecialties, setDraftSpecialties] = useState(selectedSpecialties);
    const titleId = useId();

    // 열 때마다 지금 행 값부터 보여준다
    useEffect(() => {
        if (isOpen) setDraftSpecialties(selectedSpecialties);
    }, [isOpen, selectedSpecialties]);

    // 고른 순서와 상관없이 enum 순서로 맞춰서 행과 회원앱 카드에 같은 순서로 보이게 한다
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
