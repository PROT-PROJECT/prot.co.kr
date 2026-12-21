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

const beaconUuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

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

const getFormValues = (beacon) => ({
    uuid: beacon === null ? '' : beacon.uuid,
    major: beacon === null || beacon.major === null ? '' : String(beacon.major),
});

export default function SettingsBeaconModal({isOpen, onClose, beacon}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: getFormValues(beacon)});
    const values = useWatch({control});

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
                    <button type="submit" disabled={!canSubmit} className={modalSaveButtonClassName}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        등록
                    </button>
                </div>
            </form>
        </CenterModal>
    );
}
