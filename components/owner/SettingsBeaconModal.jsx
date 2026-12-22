'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {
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
} from "@/components/owner/ownerClassNames";

// 체크인 비콘 등록 모달. 설정 헬스장 정보의 체크인 비콘 카드(SettingsCheckInBeaconCard)의 비콘 등록, 비콘 변경으로 띄운다 (사용자 지시 12-11)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면"). 모양은 토스페이먼츠 키 등록 모달(SettingsTossKeyModal)과 같다
// 비콘 설정 앱에 나오는 UUID(하이픈을 넣은 36자)와 Major(0부터 65535)를 받는다. 모양이 다르면 입력칸 아래에 알리고 등록을 누를 수 없다. 서버도 같은 기준으로 거절한다 (백엔드 Owner\BeaconRequest)
//   칸에 글자 수 제한(maxLength)을 두지 않고 앞뒤 공백을 뺀 값으로 모양을 본다. 제한을 두면 앞뒤 공백이 붙은 값을 붙여넣을 때 브라우저가 제한 글자 수에서 잘라 끝 글자가 빠진다
//   관리자 웹과 달리 Major 를 비울 수 없다. 비우면 그 UUID 비콘을 모두 이 헬스장 비콘으로 받아서, 같은 제조사 기본 UUID 를 쓰는 다른 헬스장이 비콘을 등록할 수 없게 된다
// 등록: PATCH /api/owner/center/beacon (beacon_uuid, beacon_major). 다른 헬스장(대표의 다른 지점 포함) 비콘과 겹치면 서버가 거절하고 axiosInstance 가 그 문구를 알림으로 띄운다
//   등록하면 센터 정보를 다시 받아(카드의 비콘 값, 체크인 QR 카드 숨김, 시작 가이드 체크인 비콘 등록 완료) 닫는다. 등록하는 동안은 닫지 않는다
// 열 때마다 칸을 연 때의 비콘 값으로 채운다 (등록한 비콘이 없거나 관리자가 Major 를 비워뒀으면 그 칸은 빈칸)

// 비콘 UUID 모양. 서버 uuid 규칙과 같은 8-4-4-4-12 자리 16진수다
const beaconUuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

// Major 최댓값 (iBeacon major 는 2바이트다)
const beaconMajorMax = 65535;

const beaconFields = [
    {
        name: 'uuid',
        label: 'UUID',
        inputMode: 'text',
        placeholder: '예: FDA50693-A4E2-4FB1-AFCF-C6EB07647825',
        isValid: value => beaconUuidPattern.test(value),
        errorText: '하이픈(-)을 넣은 36자리 UUID 를 입력해주세요',
    },
    {
        name: 'major',
        label: 'Major',
        inputMode: 'numeric',
        placeholder: `0부터 ${beaconMajorMax} 사이 숫자`,
        isValid: value => /^\d+$/.test(value) && Number(value) <= beaconMajorMax,
        errorText: `0부터 ${beaconMajorMax} 사이 숫자를 입력해주세요`,
    },
];

// 연 때의 비콘(getCenterBeacon 값, 없으면 null)을 칸 값으로 바꾼다
const getFormValues = (beacon) => ({
    uuid: beacon === null ? '' : beacon.uuid,
    major: beacon === null || beacon.major === null ? '' : String(beacon.major),
});

// isOpen: 열림, onClose: 닫기, beacon: 연 때 등록한 비콘 {uuid, major} 또는 null (있으면 제목이 비콘 변경이 되고 칸을 채운다)
export default function SettingsBeaconModal({isOpen, onClose, beacon}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: getFormValues(beacon)});
    const values = useWatch({control});

    // 열고 닫을 때마다 연 때의 비콘 값으로 되돌린다. 닫은 모달도 숨긴 채 화면에 남아서(CenterModal) 입력하다 만 값이 다음에 열 때까지 남지 않게 한다
    useEffect(() => {
        reset(getFormValues(beacon));
    }, [isOpen, beacon, reset]);

    const saveMutation = useMutation({
        mutationFn: formValues => ownerCentersApi.updateBeacon({beacon_uuid: formValues.uuid.trim(), beacon_major: Number(formValues.major.trim())}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            onClose();
        },
    });

    // 칸마다 입력한 값(앞뒤 공백 뺌)이 모양에 맞는지. 비어 있으면 안내 없이 등록만 막는다
    const fieldStates = beaconFields.map(field => {
        const trimmedValue = values[field.name].trim();

        return {...field, isEmpty: trimmedValue === '', isInvalid: trimmedValue !== '' && !field.isValid(trimmedValue)};
    });
    const canSubmit = fieldStates.every(field => !field.isEmpty && !field.isInvalid) && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            {/* 회원권 모달 제목 줄(77.324px). 안내 문구가 줄을 바꾸면 늘어나도록 높이 대신 아래 여백을 둔다 */}
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{beacon === null ? '체크인 비콘 등록' : '체크인 비콘 변경'}</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>
                    비콘 설정 앱에서 확인한 UUID 와 Major 를 입력해주세요. 비콘을 등록하면 이 헬스장 회원은 앱 비콘으로만 체크인하고 체크인 QR 로는 체크인할 수 없어요.
                </p>
            </div>

            <form
                onSubmit={handleSubmit(formValues => {
                    if (canSubmit) saveMutation.mutate(formValues);
                })}
            >
                <div className="pr-[23.81px] pl-[24.02px]">
                    {fieldStates.map((field, index) => {
                        const inputId = `${fieldId}-${field.name}`;
                        const errorId = `${inputId}-error`;

                        return (
                            <div key={field.name} className={index === 0 ? 'mt-[19.006px]' : 'mt-[13.022px]'}>
                                <label htmlFor={inputId} className={modalFieldLabelClassName}>{field.label}</label>
                                <input
                                    id={inputId}
                                    type="text"
                                    inputMode={field.inputMode}
                                    autoComplete="off"
                                    autoCapitalize="off"
                                    spellCheck={false}
                                    placeholder={field.placeholder}
                                    aria-invalid={field.isInvalid}
                                    aria-describedby={field.isInvalid ? errorId : undefined}
                                    {...register(field.name)}
                                    className={`px-[11.863px] ${field.isInvalid ? modalInvalidInputClassName : modalInputClassName}`}
                                />
                                {field.isInvalid && (
                                    <p id={errorId} className={`mt-[8px] font-normal break-keep ${captionClassName} ${errorTextClassName}`}>{field.errorText}</p>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className={modalFooterClassName}>
                    <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                        취소
                    </button>
                    {/* PROT / Controls (Kind=Save). 누를 수 없는 모습은 PT 상품 모달 저장 버튼과 같다 */}
                    <button type="submit" disabled={!canSubmit} className={modalSaveButtonClassName}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        등록
                    </button>
                </div>
            </form>
        </CenterModal>
    );
}
