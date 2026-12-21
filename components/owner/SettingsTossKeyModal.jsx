'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {TOSS_CLIENT_KEY_PREFIX, TOSS_SECRET_KEY_PREFIX} from "@/lib/util/constants";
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

const tossKeyMaxLength = 100;

const emptyValues = {clientKey: '', secretKey: ''};

const keyFields = [
    {name: 'clientKey', label: '클라이언트 키', prefix: TOSS_CLIENT_KEY_PREFIX},
    {name: 'secretKey', label: '시크릿 키', prefix: TOSS_SECRET_KEY_PREFIX},
];

export default function SettingsTossKeyModal({isOpen, onClose, isRegistered}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});

    useEffect(() => {
        reset(emptyValues);
    }, [isOpen, reset]);

    const saveMutation = useMutation({
        mutationFn: formValues => ownerCentersApi.updateTossKey({client_key: formValues.clientKey.trim(), secret_key: formValues.secretKey.trim()}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            onClose();
        },
    });

    const fieldStates = keyFields.map(field => {
        const trimmedValue = values[field.name].trim();

        return {...field, isEmpty: trimmedValue === '', isInvalid: trimmedValue !== '' && !trimmedValue.startsWith(field.prefix)};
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
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{isRegistered ? '토스페이먼츠 키 변경' : '토스페이먼츠 키 등록'}</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>토스페이먼츠 개발자센터 API 키 메뉴의 주문서형, 결제창형 연동 키를 입력해주세요.</p>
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
                                    autoComplete="off"
                                    autoCapitalize="off"
                                    spellCheck={false}
                                    maxLength={tossKeyMaxLength}
                                    placeholder={`${field.prefix} 로 시작하는 키`}
                                    aria-invalid={field.isInvalid}
                                    aria-describedby={field.isInvalid ? errorId : undefined}
                                    {...register(field.name)}
                                    className={`px-[11.863px] ${field.isInvalid ? modalInvalidInputClassName : modalInputClassName}`}
                                />
                                {field.isInvalid && (
                                    <p id={errorId} className={`mt-[8px] font-normal break-keep ${captionClassName} ${errorTextClassName}`}>
                                        {`${field.prefix} 로 시작하는 라이브 키를 입력해주세요`}
                                    </p>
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
