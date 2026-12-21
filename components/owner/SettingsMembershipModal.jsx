'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import {ownerMembershipProductsQueryKey} from "@/hooks/useOwnerMembershipProductsQuery";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";
import {extractNumber} from "@/lib/util/utils";
import {
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
} from "@/components/owner/ownerClassNames";

export const membershipModalModes = {
    add: 'add',
    edit: 'edit',
};

const texts = {
    [membershipModalModes.add]: {title: '회원권 추가', submitLabel: '상품 추가'},
    [membershipModalModes.edit]: {title: '회원권 수정', submitLabel: '상품 수정'},
};

const emptyValues = {name: '', months: '', price: ''};

const nameMaxLength = 50;

const getFormValues = membership => {
    if (!membership) return emptyValues;
    return {name: membership.name, months: String(membership.months), price: String(membership.price)};
};

const toProductParams = values => ({name: values.name.trim(), months: Number(values.months), price: Number(values.price)});

export default function SettingsMembershipModal({mode, isOpen, onClose, membership}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const [name, months, price] = useWatch({control, name: ['name', 'months', 'price']});
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;
    const isEdit = mode === membershipModalModes.edit;

    const saveMutation = useMutation({
        mutationFn: values => (isEdit ? ownerMembershipProductsApi.update(membership.id, toProductParams(values)) : ownerMembershipProductsApi.store(toProductParams(values))),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});
            onClose();
        },
    });
    const canSubmit = name.trim() !== '' && Number(months) >= 1 && price !== '' && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    useEffect(() => {
        if (isOpen) reset(getFormValues(membership));
    }, [isOpen, membership, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`h-[77.324px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{title}</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>기간제 정기 이용권</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={`${fieldId}-name`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>상품명</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder="예) 정기 3개월" maxLength={nameMaxLength} {...register('name')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-months`} className={modalFieldLabelClassName}>이용 기간 (개월)</label>
                        <div className="relative">
                            <input
                                id={`${fieldId}-months`}
                                type="text"
                                inputMode="numeric"
                                maxLength={3}
                                autoComplete="off"
                                {...register('months', {onChange: event => setValue('months', extractNumber(event.target.value))})}
                                className={`pr-[39.487px] pl-[11.863px] ${modalInputClassName}`}
                            />
                            <span className={`right-[10.487px] ${modalUnitClassName}`}>개월</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-price`} className={modalFieldLabelClassName}>판매 가격</label>
                        <OwnerPriceInput control={control} name="price" id={`${fieldId}-price`}/>
                    </div>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(values => saveMutation.mutate(values))} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    {submitLabel}
                </button>
            </div>
        </CenterModal>
    );
}
