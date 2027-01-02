'use client';

import {confirmRetrySave} from "@/lib/util/dialog";
import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import PtPeriodChoice from "@/components/app/PtPeriodChoice";
import {isMonthlyProduct, PT_VALID_DAYS_MAX} from "@/lib/util/ptPeriod";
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

const emptyValues = {name: '', lessonCount: '', price: '', validMonths: '', hasPeriod: true, validDays: '', trainerId: ''};

// 수정은 고른 상품(PT 상품 카드 PtProduct) 값으로 시작한다. 숫자 칸과 트레이너 칸은 글자로 둔다
const getFormValues = product => {
    if (!product) return emptyValues;
    return {name: product.name, lessonCount: String(product.lesson_count), price: String(product.price), validMonths: String(product.valid_months), hasPeriod: product.valid_days !== 0, validDays: product.valid_days ? String(product.valid_days) : '', trainerId: String(product.trainer_id)};
};

const toProductParams = (values, isMonthly) => ({
    name: values.name.trim(),
    lesson_count: Number(values.lessonCount),
    price: Number(values.price),
    ...(isMonthly ? {valid_months: Number(values.validMonths)} : {valid_days: values.hasPeriod ? Number(values.validDays) : 0}),
    trainer_id: Number(values.trainerId),
});

// 담당 트레이너로 고를 수 있는 소속 상태와 상태마다 받는 수
const trainerStatuses = [CenterTrainerStatus.ACTIVE, CenterTrainerStatus.ON_LEAVE];
const trainerListPerPage = 100;

// 활동중, 휴직 소속 트레이너를 상태마다 받아 이어 붙인다
const fetchSelectableTrainers = () => Promise.all(
    trainerStatuses.map(status => ownerCenterTrainersApi.index({status, per_page: trainerListPerPage}).then(response => response.data.data)),
).then(centerTrainerLists => centerTrainerLists.flat());

// 담당 트레이너 고르는 목록 {value(trainers id 글자), label(이름)}. 소속 트레이너에서 탈퇴 처리된 트레이너를 빼고, 수정하는 상품의 트레이너가 없으면 더한다
const getTrainerOptions = (centerTrainers, product) => {
    const options = centerTrainers
        .filter(centerTrainer => centerTrainer.trainer.deleted_at === null)
        .map(centerTrainer => ({value: String(centerTrainer.trainer_id), label: centerTrainer.trainer.name}));
    if (product === null || options.some(option => option.value === String(product.trainer_id))) return options;

    return [{value: String(product.trainer_id), label: product.trainer.name}, ...options];
};

// mode: add, edit (ptProductModalModes), isOpen: 열림, onClose: 닫기
// product: 수정할 PT 상품 (PT 상품 카드 PtProduct). 추가는 없다
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function SettingsPtProductModal({mode, isOpen, onClose, product}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;
    const isEdit = mode === ptProductModalModes.edit;
    // 일수 상품이 생기기 전에 만든 개월 상품은 개월 그대로 고친다. 새 상품은 일수 또는 기간 없음이다
    const isMonthly = isEdit && product !== null && isMonthlyProduct(product);

    // 담당 트레이너 고르는 목록은 모달이 열려 있을 때 받는다
    const trainersQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'list', {statuses: trainerStatuses, per_page: trainerListPerPage}],
        queryFn: fetchSelectableTrainers,
        enabled: isOpen,
    });
    const trainerOptions = trainersQuery.isSuccess ? getTrainerOptions(trainersQuery.data, isEdit ? product : null) : [];
    // 고른 트레이너 이름. 목록을 받기 전에는 비워 둔다
    const selectedTrainerLabel = trainerOptions.find(option => option.value === values.trainerId)?.label;

    const saveMutation = useMutation({
        mutationFn: formValues => (isEdit ? ownerPtProductsApi.update(product.id, toProductParams(formValues, isMonthly), {skipAlert: true}) : ownerPtProductsApi.store(toProductParams(formValues, isMonthly), {skipAlert: true})),
        onError: (error, formValues) => {
            if (!isEdit) queryClient.invalidateQueries({queryKey: ownerPtProductsQueryKey});
            confirmRetrySave(error, isEdit ? () => saveMutation.mutate(formValues) : null);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerPtProductsQueryKey});
            onClose();
        },
    });
    const canSubmit = values.name.trim() !== '' && Number(values.lessonCount) >= 1 && values.price !== '' && (isMonthly ? Number(values.validMonths) >= 1 : !values.hasPeriod || (Number(values.validDays) >= 1 && Number(values.validDays) <= PT_VALID_DAYS_MAX)) && values.trainerId !== '' && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    // 열 때마다 입력칸을 처음 값으로 되돌린다 (추가는 빈 칸, 수정은 고른 상품 값)
    useEffect(() => {
        if (isOpen) reset(getFormValues(product));
    }, [isOpen, product, reset]);

    const keepCount = fieldName => event => setValue(fieldName, limitString(extractNumber(event.target.value), fieldName === 'validDays' ? String(PT_VALID_DAYS_MAX).length : PT_PRODUCT_COUNT_MAX_LENGTH));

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

                {!isMonthly && (
                    <div className="mt-[13.022px]">
                        <PtPeriodChoice hasPeriod={values.hasPeriod} onChange={hasPeriod => setValue('hasPeriod', hasPeriod)}/>
                    </div>
                )}

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-period`} className={modalFieldLabelClassName}>{isMonthly ? '유효 기간 (개월)' : '유효 기간 (일)'}</label>
                        <div className="relative">
                            <input
                                key={isMonthly ? 'validMonths' : 'validDays'}
                                id={`${fieldId}-period`}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                disabled={!isMonthly && !values.hasPeriod}
                                placeholder={!isMonthly && !values.hasPeriod ? '기간 없음' : ''}
                                {...register(isMonthly ? 'validMonths' : 'validDays', {onChange: keepCount(isMonthly ? 'validMonths' : 'validDays')})}
                                className={`pr-[39.487px] pl-[11.863px] disabled:opacity-60 ${modalInputClassName}`}
                            />
                            <span className={`right-[10.487px] ${modalUnitClassName}`}>{isMonthly ? '개월' : '일'}</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-trainer`} className={modalFieldLabelClassName}>담당 트레이너</label>
                        {/* 입력칸과 같은 상자에 고른 트레이너 이름과 회원, 트레이너 수정 모달의 고르는 칸 화살표를 둔다. 누르면 고르는 목록(OwnerSelect)을 펼친다 (사용자 지시 12-10) */}
                        <div className={`relative ${selectGroupClassName}`}>
                            {/* 목록을 모달을 연 뒤에 받아서 고른 값이 목록보다 먼저 정해진다. 목록이 오면 고른 트레이너 이름이 보인다 */}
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
