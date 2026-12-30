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
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 편의시설 추가 모달. 센터 설정 헬스장 정보(SettingsGymInfoForm)의 시설 추가 + 로 띄운다. 제목, 설명, 버튼 글자는 Figma 15 · 게시·결제·센터 설정의 시설 추가 창이다
// 틀(모서리, 테두리, 그림자), 제목만 있는 제목 줄, 아래 버튼 띠는 상담 시간 설정 모달(ConsultationTimeModal)과 같고 폭만 칸 하나에 맞게 줄였다 (360px)
//   칸 이름, 입력칸, 취소와 추가 버튼은 회원권 추가 모달(SettingsMembershipModal)과 같다 (ownerClassNames 의 modal 클래스). 딤, 전환도 같다 (검정 45%, 딤을 눌러도 닫히지 않음)
// 시설 이름은 20자까지 받는다. 추가는 이름을 쓰기 전(공백만 쓴 경우 포함)과 이미 있는 시설과 이름이 같을 때 누를 수 없다
//   같을 때는 입력칸 아래에 안내를 띄운다. 안내 글자와 입력칸 테두리는 트레이너앱 프로필 소개 칸의 Error 모습과 같다 (errorTextClassName, modalInvalidInputClassName)
//   이름 앞뒤 공백은 빼고 비교하고 더한다. 서버가 대소문자를 가리지 않고 같은 이름을 막아서(distinct:ignore_case) GX 와 gx 도 같은 이름으로 본다
// 추가를 누르면 편의시설 칩 목록 끝에 더하고 모달을 닫는다. 헬스장 정보의 변경 취소를 누르면 더한 칩도 처음 목록으로 돌아간다
//   닫히는 전환(0.3초) 동안에는 방금 더한 이름이 목록에 들어가 있어 같은 이름으로 보이므로, 같은 이름 확인은 열려 있을 때만 한다
//   그래서 닫히는 동안 오류 안내, 빨간 테두리, 꺼진 추가 버튼 없이 누른 때 모습 그대로 사라지고, 그동안 다시 눌러도 더하지 않는다
// 모달은 늘 그려져 있어서 다시 열면 이름 칸을 비운다

const facilityNameMaxLength = 20;

// isOpen: 열림, onClose: 취소 (모달 닫기)
// facilities: 지금 편의시설 이름 목록 (같은 이름 확인), onAdd: 추가 (더할 시설 이름을 넘긴다. 모달 닫기는 쓰는 쪽이 한다)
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
            <div className={`border-b-[0.981px] px-[21.28px] pt-[23.28px] pb-[16px] ${borderColorClassName}`}>
                <h2 id={titleId} className={`text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>시설을 추가해 주세요</h2>
                <p className={`mt-[4px] font-normal break-keep ${captionClassName} ${secondaryTextClassName}`}>회원 앱의 센터 정보에 시설 이름이 표시됩니다.</p>
            </div>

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
                    {/* PROT / Controls (Kind=Save). 칩 목록에만 더하고, 저장은 헬스장 정보의 변경사항 저장이 맡는다 */}
                    <button type="submit" disabled={!canAdd} className={modalSaveButtonClassName}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        추가하기
                    </button>
                </div>
            </form>
        </CenterModal>
    );
}
