'use client';

import {confirmRetrySave} from "@/lib/util/dialog";
import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import ownerPtProductsApi from "@/lib/api/owner/ownerPtProductsApi";
import {ownerPtProductsQueryKey} from "@/hooks/useOwnerPtProductsQuery";
import {CenterTrainerStatus} from "@/enums/statuses";
import {extractNumber, limitString} from "@/lib/util/utils";
import {PT_PRODUCT_COUNT_MAX_LENGTH, PT_PRODUCT_TEXT_MAX_LENGTH} from "@/lib/util/constants";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputBoxClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
    primaryTextClassName,
} from "@/components/owner/ownerClassNames";

export const ptProductModalModes = {
    add: 'add',
    edit: 'edit',
};

const texts = {
    [ptProductModalModes.add]: {title: 'PT 상품 추가', submitLabel: '상품 추가'},
    [ptProductModalModes.edit]: {title: 'PT 상품 수정', submitLabel: '상품 수정'},
};

const emptyValues = {name: '', lessonCount: '', price: '', validMonths: '', trainerId: ''};

const getFormValues = product => {
    if (!product) return emptyValues;
    return {name: product.name, lessonCount: String(product.lesson_count), price: String(product.price), validMonths: String(product.valid_months), trainerId: String(product.trainer_id)};
};

const toProductParams = values => ({
    name: values.name.trim(),
    lesson_count: Number(values.lessonCount),
    price: Number(values.price),
    valid_months: Number(values.validMonths),
    trainer_id: Number(values.trainerId),
});

const trainerStatuses = [CenterTrainerStatus.ACTIVE, CenterTrainerStatus.ON_LEAVE];
const trainerListPerPage = 100;

const fetchSelectableTrainers = () => Promise.all(
    trainerStatuses.map(status => ownerCenterTrainersApi.index({status, per_page: trainerListPerPage}).then(response => response.data.data)),
).then(centerTrainerLists => centerTrainerLists.flat());

const getTrainerOptions = (centerTrainers, product) => {
    const options = centerTrainers
        .filter(centerTrainer => centerTrainer.trainer.deleted_at === null)
        .map(centerTrainer => ({value: String(centerTrainer.trainer_id), label: centerTrainer.trainer.name}));
    if (product === null || options.some(option => option.value === String(product.trainer_id))) return options;

    return [{value: String(product.trainer_id), label: product.trainer.name}, ...options];
};

export default function SettingsPtProductModal({mode, isOpen, onClose, product, onPauseRule}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;
    const isEdit = mode === ptProductModalModes.edit;

    const trainersQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'list', {statuses: trainerStatuses, per_page: trainerListPerPage}],
        queryFn: fetchSelectableTrainers,
        enabled: isOpen,
    });
    const trainerOptions = trainersQuery.isSuccess ? getTrainerOptions(trainersQuery.data, isEdit ? product : null) : [];
    const selectedTrainerLabel = trainerOptions.find(option => option.value === values.trainerId)?.label;

    const saveMutation = useMutation({
        mutationFn: formValues => (isEdit ? ownerPtProductsApi.update(product.id, toProductParams(formValues), {skipAlert: true}) : ownerPtProductsApi.store(toProductParams(formValues), {skipAlert: true})),
        onError: (error, formValues) => {
            if (!isEdit) queryClient.invalidateQueries({queryKey: ownerPtProductsQueryKey});
            confirmRetrySave(error, isEdit ? () => saveMutation.mutate(formValues) : null);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerPtProductsQueryKey});
            onClose();
        },
    });
    const canSubmit = values.name.trim() !== '' && Number(values.lessonCount) >= 1 && values.price !== '' && Number(values.validMonths) >= 1 && values.trainerId !== '' && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    useEffect(() => {
        if (isOpen) reset(getFormValues(product));
    }, [isOpen, product, reset]);

    const keepCount = fieldName => event => setValue(fieldName, limitString(extractNumber(event.target.value), PT_PRODUCT_COUNT_MAX_LENGTH));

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
                <p className={`truncate ${modalDescriptionClassName}`}>횟수제 개인레슨 상품</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={`${fieldId}-name`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>상품명</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder="예) 10회 PT권" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('name')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-lesson-count`} className={modalFieldLabelClassName}>레슨 횟수</label>
                        <div className="relative">
                            <input
                                id={`${fieldId}-lesson-count`}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                {...register('lessonCount', {onChange: keepCount('lessonCount')})}
                                className={`pr-[39.487px] pl-[11.863px] ${modalInputClassName}`}
                            />
                            <span className={`right-[10.487px] ${modalUnitClassName}`}>회</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-price`} className={modalFieldLabelClassName}>판매 가격</label>
                        <OwnerPriceInput control={control} name="price" id={`${fieldId}-price`}/>
                    </div>
                </div>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-valid-months`} className={modalFieldLabelClassName}>유효 기간 (개월)</label>
                        <div className="relative">
                            <input
                                id={`${fieldId}-valid-months`}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                {...register('validMonths', {onChange: keepCount('validMonths')})}
                                className={`pr-[39.487px] pl-[11.863px] ${modalInputClassName}`}
                            />
                            <span className={`right-[10.487px] ${modalUnitClassName}`}>개월</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-trainer`} className={modalFieldLabelClassName}>담당 트레이너</label>
                        <div className={`relative ${selectGroupClassName}`}>
                            <OwnerSelect
                                id={`${fieldId}-trainer`}
                                label="담당 트레이너"
                                value={values.trainerId}
                                options={trainerOptions}
                                onChange={trainerId => setValue('trainerId', trainerId)}
                                className={`flex w-full items-center pr-[38.487px] pl-[11.863px] text-left font-semibold ${bodySmallClassName} ${primaryTextClassName} ${modalInputBoxClassName}`}
                            >
                                <span className="min-w-0 truncate">{values.trainerId === '' ? '트레이너 선택' : selectedTrainerLabel}</span>
                            </OwnerSelect>
                            <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10.487px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                        </div>
                    </div>
                </div>
            </div>

            {isEdit && product && (
                <button type="button" onClick={() => onPauseRule(product)} disabled={saveMutation.isPending} className={`mx-[24px] mt-[14px] cursor-pointer self-start underline ${modalDescriptionClassName}`}>휴회 조건 설정</button>
            )}

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(formValues => saveMutation.mutate(formValues))} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    {submitLabel}
                </button>
            </div>
        </CenterModal>
    );
}
