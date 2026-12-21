'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BusinessNumberInput from "@/components/BusinessNumberInput";
import CenterModal from "@/components/app/CenterModal";
import {
    addressSearchButtonClassName,
    captionClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";
import useAddress from "@/hooks/useAddress";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {BUSINESS_NUMBER_LENGTH, CENTER_ADDRESS_MAX_LENGTH, CENTER_LOCATION_MISSING_ALERT, CENTER_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";

const emptyValues = {gymName: '', businessNumber: '', address: ''};

export default function OwnerCenterAddModal({isOpen, onClose, onAdded}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const {open: openAddressSearch, isReady: isAddressSearchReady} = useAddress();

    const addMutation = useMutation({
        mutationFn: async (formValues) => {
            const address = formValues.address.trim();
            const location = await findCenterLocation(address);
            const response = await ownerCentersApi.store({
                center_name: formValues.gymName.trim(),
                business_number: formValues.businessNumber,
                address,
                latitude: location.latitude,
                longitude: location.longitude,
            });
            return {response, isLocationMissing: location.latitude === null};
        },
        onSuccess: async ({response, isLocationMissing}) => {
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            await onAdded(response.data.data);
            onClose();
        },
    });

    const canSubmit = values.gymName.trim() !== ''
        && values.businessNumber.length === BUSINESS_NUMBER_LENGTH
        && values.address.trim() !== ''
        && !addMutation.isPending;

    const closeModal = () => {
        if (!addMutation.isPending) onClose();
    };

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

    useEffect(() => {
        if (isOpen) reset(emptyValues);
    }, [isOpen, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`h-[77.324px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>지점 추가</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>새 지점을 등록하면 헬스장 코드가 발급돼요.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={`${fieldId}-name`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>헬스장 이름</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="organization" placeholder="예) 스트롱핏 역삼점" maxLength={CENTER_NAME_MAX_LENGTH} {...register('gymName')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <label htmlFor={`${fieldId}-business`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>사업자 등록번호</label>
                <BusinessNumberInput control={control} name="businessNumber" id={`${fieldId}-business`} placeholder="숫자 10자리" labelClassName="block" className={`px-[11.863px] ${modalInputClassName}`}/>
                <p className={`mt-[4px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>사업자 진위 확인 후 등록이 완료됩니다.</p>

                <label htmlFor={`${fieldId}-address`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>주소</label>
                <div className="flex items-end gap-[8.201px]">
                    <input id={`${fieldId}-address`} type="text" autoComplete="street-address" maxLength={CENTER_ADDRESS_MAX_LENGTH} {...register('address')} className={`flex-1 px-[11.863px] ${modalInputClassName}`}/>
                    <button type="button" onClick={searchAddress} disabled={!isAddressSearchReady} className={addressSearchButtonClassName}>
                        주소 검색
                    </button>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={addMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(formValues => addMutation.mutate(formValues))} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    지점 추가
                </button>
            </div>
        </CenterModal>
    );
}
