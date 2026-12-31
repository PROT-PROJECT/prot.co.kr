'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import ownerCouponsApi from "@/lib/api/owner/ownerCouponsApi";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import {CouponTarget, FormatCouponTarget} from "@/enums/types";
import {extractNumber, formatPoint, formatWon, limitString, toSelectOptions} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    dialogTitleClassName,
    errorTextClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputBoxClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
    primaryTextClassName,
    secondaryTextClassName,
    tableCheckboxCheckedClassName,
    tableCheckboxUncheckedClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

export const couponModalModes = {
    add: 'add',
    edit: 'edit',
};

const texts = {
    [couponModalModes.add]: {title: '교환 쿠폰 등록', submitLabel: '쿠폰 등록'},
    [couponModalModes.edit]: {title: '교환 쿠폰 수정', submitLabel: '쿠폰 수정'},
};

const nameMaxLength = 50;
const maxPoint = 1000000;
const maxAmount = 10000000;
const maxValidDays = 365;
const maxMonthlyLimit = 100;

const targetOptions = toSelectOptions(Object.values(CouponTarget), FormatCouponTarget);

const emptyValues = {name: '', requiredPoint: '', discountAmount: '', target: CouponTarget.ALL, ptProductIds: [], minPaymentAmount: '', validDays: '', monthlyLimit: '', isVisible: true};

export const getFormValues = coupon => {
    if (coupon === null) return emptyValues;

    return {
        name: coupon.name,
        requiredPoint: String(coupon.required_point),
        discountAmount: String(coupon.discount_amount),
        target: coupon.target,
        ptProductIds: coupon.pt_products.map(ptProduct => ptProduct.id),
        minPaymentAmount: coupon.min_payment_amount === 0 ? '' : String(coupon.min_payment_amount),
        validDays: String(coupon.valid_days),
        monthlyLimit: coupon.monthly_limit === null ? '' : String(coupon.monthly_limit),
        isVisible: coupon.is_visible === 1,
    };
};

const getExistingPtProductIds = (ptProductIds, ptProducts) => ptProductIds.filter(ptProductId => ptProducts.some(ptProduct => ptProduct.id === ptProductId));

export const toCouponParams = ({name, requiredPoint, discountAmount, target, ptProductIds, minPaymentAmount, validDays, monthlyLimit, isVisible}) => ({
    name,
    required_point: requiredPoint,
    discount_amount: discountAmount,
    target,
    pt_product_ids: target === CouponTarget.PRODUCT ? ptProductIds : [],
    min_payment_amount: minPaymentAmount,
    valid_days: validDays,
    monthly_limit: monthlyLimit,
    is_visible: isVisible ? 1 : 0,
});

export const getRangeError = (text, min, max, formatValue) => {
    if (text === '') return null;
    const value = Number(text);
    if (value >= min && value <= max) return null;

    return `${formatValue(min)}부터 ${formatValue(max)}까지 입력할 수 있어요`;
};

const formatDays = days => `${days}일`;

const formatSheets = count => `${count}장`;

function NumberField({id, label, field, unit, placeholder = '', error}) {
    return (
        <div className="min-w-0">
            <label htmlFor={id} className={modalFieldLabelClassName}>{label}</label>
            <div className="relative">
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={placeholder}
                    aria-invalid={error !== null}
                    aria-describedby={error === null ? undefined : `${id}-error`}
                    {...field}
                    className={`pr-[39.487px] pl-[11.863px] ${error === null ? modalInputClassName : modalInvalidInputClassName}`}
                />
                <span className={`right-[10.487px] ${modalUnitClassName}`}>{unit}</span>
            </div>
            <FieldError id={`${id}-error`} error={error}/>
        </div>
    );
}

function FieldError({id, error}) {
    if (error === null) return null;

    return <p id={id} className={`mt-[4px] font-semibold ${captionClassName} ${errorTextClassName}`}>{error}</p>;
}

export default function CouponFormModal({mode, isOpen, onClose, coupon}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;
    const isEdit = mode === couponModalModes.edit;
    const isProductTarget = values.target === CouponTarget.PRODUCT;

    const ptProductsQuery = useOwnerPtProductsQuery({enabled: isOpen});
    const selectedPtProductIds = ptProductsQuery.isSuccess ? getExistingPtProductIds(values.ptProductIds, ptProductsQuery.data) : [];

    const saveMutation = useMutation({
        mutationFn: params => (isEdit ? ownerCouponsApi.update(coupon.id, params) : ownerCouponsApi.store(params)),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['owner', 'coupons']});
            onClose();
        },
    });

    useEffect(() => {
        if (isOpen) reset(getFormValues(isEdit ? coupon : null));
    }, [isOpen, isEdit, coupon, reset]);

    const errors = {
        requiredPoint: getRangeError(values.requiredPoint, 1, maxPoint, formatPoint),
        discountAmount: getRangeError(values.discountAmount, 1, maxAmount, formatWon),
        minPaymentAmount: getRangeError(values.minPaymentAmount, 0, maxAmount, formatWon),
        validDays: getRangeError(values.validDays, 1, maxValidDays, formatDays),
        monthlyLimit: getRangeError(values.monthlyLimit, 1, maxMonthlyLimit, formatSheets),
    };
    const hasRangeError = Object.values(errors).some(error => error !== null);
    const canSubmit = values.name.trim() !== ''
        && values.requiredPoint !== ''
        && values.discountAmount !== ''
        && values.validDays !== ''
        && !hasRangeError
        && (!isProductTarget || selectedPtProductIds.length > 0)
        && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    const submit = formValues => saveMutation.mutate(toCouponParams({
        name: formValues.name.trim(),
        requiredPoint: Number(formValues.requiredPoint),
        discountAmount: Number(formValues.discountAmount),
        target: formValues.target,
        ptProductIds: selectedPtProductIds,
        minPaymentAmount: formValues.minPaymentAmount === '' ? 0 : Number(formValues.minPaymentAmount),
        validDays: Number(formValues.validDays),
        monthlyLimit: formValues.monthlyLimit === '' ? null : Number(formValues.monthlyLimit),
        isVisible: formValues.isVisible,
    }));

    const registerNumber = (fieldName, maxValue) => register(fieldName, {
        onChange: event => setValue(fieldName, limitString(extractNumber(event.target.value), String(maxValue).length)),
    });

    const togglePtProduct = ptProductId => {
        const nextIds = selectedPtProductIds.includes(ptProductId)
            ? selectedPtProductIds.filter(selectedId => selectedId !== ptProductId)
            : [...selectedPtProductIds, ptProductId];
        setValue('ptProductIds', nextIds);
    };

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
                <p className={`truncate ${modalDescriptionClassName}`}>회원이 포인트로 교환하는 정액 할인 쿠폰</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                {isEdit && (
                    <p className={`mt-[16px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[12px] py-[10px] font-normal ${captionClassName} ${secondaryTextClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                        수정한 내용은 이후 교환되는 쿠폰부터 적용돼요. 이미 발급된 쿠폰의 할인 금액과 유효기간은 바뀌지 않아요.
                    </p>
                )}

                <label htmlFor={`${fieldId}-name`} className={`mt-[16px] ${modalFieldLabelClassName}`}>쿠폰 이름</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder="예) PT 5,000원 할인 쿠폰" maxLength={nameMaxLength} {...register('name')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <NumberField id={`${fieldId}-required-point`} label="필요 포인트" field={registerNumber('requiredPoint', maxPoint)} unit="P" error={errors.requiredPoint}/>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-discount`} className={modalFieldLabelClassName}>할인 금액</label>
                        <OwnerPriceInput control={control} name="discountAmount" id={`${fieldId}-discount`} isInvalid={errors.discountAmount !== null}/>
                        <FieldError id={`${fieldId}-discount-error`} error={errors.discountAmount}/>
                    </div>
                </div>
                <p className={`mt-[6px] font-normal break-keep ${captionClassName} ${secondaryTextClassName}`}>할인 금액보다 가격이 높은 상품에만 사용할 수 있어요.</p>

                <label htmlFor={`${fieldId}-target`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>사용 가능 상품</label>
                <div className={`relative ${selectGroupClassName}`}>
                    <OwnerSelect
                        id={`${fieldId}-target`}
                        label="사용 가능 상품"
                        value={values.target}
                        options={targetOptions}
                        onChange={target => setValue('target', target)}
                        className={`flex w-full items-center pr-[38.487px] pl-[11.863px] text-left font-semibold ${bodySmallClassName} ${primaryTextClassName} ${modalInputBoxClassName}`}
                    >
                        <span className="min-w-0 truncate">{FormatCouponTarget[values.target]}</span>
                    </OwnerSelect>
                    <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10.487px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                </div>

                {isProductTarget && (
                    <div role="group" aria-label="쿠폰을 사용할 PT 상품" className={`mt-[8px] max-h-[188px] overflow-y-auto rounded-[12px] border p-[4px] ${borderColorClassName}`}>
                        {ptProductsQuery.isLoading && Array.from({length: 3}, (_, index) => (
                            <div key={index} className="flex h-[40px] items-center gap-[10px] px-[8px]">
                                <Skeleton className="size-[16px] flex-none rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[140px] rounded-[4px]"/>
                            </div>
                        ))}
                        {ptProductsQuery.isSuccess && ptProductsQuery.data.length === 0 && (
                            <EmptyNotice className="px-[8px] py-[10px]">등록된 PT 상품이 없어요. 설정 헬스장 상품에서 PT 상품을 먼저 추가해주세요.</EmptyNotice>
                        )}
                        {ptProductsQuery.isSuccess && ptProductsQuery.data.map(ptProduct => {
                            const isChecked = selectedPtProductIds.includes(ptProduct.id);
                            return (
                                <button
                                    key={ptProduct.id}
                                    type="button"
                                    role="checkbox"
                                    aria-checked={isChecked}
                                    onClick={() => togglePtProduct(ptProduct.id)}
                                    className="flex h-[40px] w-full cursor-pointer items-center gap-[10px] rounded-[8px] px-[8px] text-left outline-none hover:bg-[var(--prot-color-text-primary-alpha-7)] focus-visible:bg-[var(--prot-color-text-primary-alpha-7)] dark:hover:bg-[var(--prot-dark-surface-selected)] dark:focus-visible:bg-[var(--prot-dark-surface-selected)]"
                                >
                                    <span aria-hidden="true" className={`relative block size-[16px] flex-none rounded-[var(--prot-shared-cornerradius-4,4px)] border ${isChecked ? tableCheckboxCheckedClassName : tableCheckboxUncheckedClassName}`}>
                                        {isChecked && (
                                            <svg viewBox="0 0 16 16" fill="none" stroke="#ffffff" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" className="absolute -top-px -left-px size-[16px]">
                                                <path d="M3.33333 8L6 10.6667L12.6667 4"/>
                                            </svg>
                                        )}
                                    </span>
                                    <span className={`min-w-0 flex-1 truncate font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{ptProduct.name}</span>
                                    <span className={`max-w-[40%] flex-none truncate font-normal ${captionClassName} ${tertiaryTextClassName}`}>{`${ptProduct.trainer.name} 트레이너`}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-min-payment`} className={modalFieldLabelClassName}>최소 결제 금액</label>
                        <OwnerPriceInput control={control} name="minPaymentAmount" id={`${fieldId}-min-payment`} placeholder="제한 없음" isInvalid={errors.minPaymentAmount !== null}/>
                        <FieldError id={`${fieldId}-min-payment-error`} error={errors.minPaymentAmount}/>
                    </div>
                    <NumberField id={`${fieldId}-valid-days`} label="유효기간 (발급일부터)" field={registerNumber('validDays', maxValidDays)} unit="일" error={errors.validDays}/>
                </div>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <NumberField id={`${fieldId}-monthly-limit`} label="회원당 한 달 교환 한도" field={registerNumber('monthlyLimit', maxMonthlyLimit)} unit="장" placeholder="제한 없음" error={errors.monthlyLimit}/>
                    <div className="min-w-0">
                        <p id={`${fieldId}-visible`} className={modalFieldLabelClassName}>노출</p>
                        <div className="mt-[4.29px] flex h-[44.018px] items-center gap-[10px]">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={values.isVisible}
                                aria-labelledby={`${fieldId}-visible`}
                                onClick={() => setValue('isVisible', !values.isVisible)}
                                className="flex-none cursor-pointer rounded-full"
                            >
                                <SwitchTrack isOn={values.isVisible} size="small"/>
                            </button>
                            <span className={`min-w-0 font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{values.isVisible ? '회원앱 교환 목록에 표시' : '회원앱 교환 목록에서 숨김'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(submit)} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    {submitLabel}
                </button>
            </div>
        </CenterModal>
    );
}
