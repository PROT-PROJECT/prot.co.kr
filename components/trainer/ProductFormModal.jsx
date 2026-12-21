'use client';

import {useEffect, useId} from "react";
import {useController, useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";
import {extractNumber, formatNumber, limitString} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {PT_PRODUCT_COUNT_MAX_LENGTH, PT_PRODUCT_TEXT_MAX_LENGTH} from "@/lib/util/constants";
import {labelClassName} from "@/components/app/commonClassNames";

const emptyValues = {
    name: '',
    subtitle: '',
    lessonCount: '',
    minutes: '',
    price: '',
    validMonths: '',
};

const requiredFieldNames = ['name', 'lessonCount', 'minutes', 'price', 'validMonths'];

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const fieldLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const inputBoxClassName = 'flex w-full items-center rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]';

const inputClassName = `h-[20px] w-full min-w-0 bg-transparent font-semibold outline-none ${bodySmallClassName}`;

const textInputBoxClassName = `h-[44.018px] px-[12px] ${inputBoxClassName}`;
const textInputClassName = `${inputClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-primary)]`;

const unitInputBoxClassName = `h-[48px] px-[12.283px] ${inputBoxClassName}`;
const unitInputClassName = `${inputClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

const submitButtonClassName = `flex h-[44px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] bg-[var(--prot-color-brand-primary)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

const disabledSubmitButtonClassName = `flex h-[44px] flex-none items-center justify-center rounded-[17.168px] bg-[var(--prot-color-supporting-e6e8ec)] font-semibold whitespace-nowrap text-[#7a7a7a] dark:bg-[#333] dark:text-[#999] [&_img]:brightness-[0.478] dark:[&_img]:brightness-[0.832] ${labelClassName}`;

const formatPrice = (price) => price === '' ? '' : formatNumber(price);

const PRICE_MAX_LENGTH = 10;

function NumberInput({control, name, id, className, maxLength = PT_PRODUCT_COUNT_MAX_LENGTH, formatValue = value => value}) {
    const {field} = useController({control, name});

    return (
        <input
            id={id}
            type="text"
            inputMode="numeric"
            value={formatValue(field.value)}
            onChange={event => field.onChange(limitString(extractNumber(event.target.value), maxLength))}
            onBlur={field.onBlur}
            ref={field.ref}
            className={className}
        />
    );
}

export default function ProductFormModal({isOpen, onClose, product}) {
    const isEdit = product !== null;
    const queryClient = useQueryClient();
    const {register, control, reset, watch, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = watch();
    const canSubmit = requiredFieldNames.every(fieldName => values[fieldName].trim() !== '');
    const titleId = useId();
    const fieldIdPrefix = useId();
    const getFieldId = (fieldName) => `${fieldIdPrefix}-${fieldName}`;

    useEffect(() => {
        if (!isOpen) return;
        if (!isEdit) {
            reset(emptyValues);
            return;
        }
        reset({
            name: product.name,
            subtitle: product.subtitle ?? '',
            lessonCount: String(product.lesson_count),
            minutes: String(product.lesson_minutes),
            price: String(product.price),
            validMonths: String(product.valid_months),
        });
    }, [isOpen, isEdit, product, reset]);

    const closeAfterReload = () => queryClient.invalidateQueries({queryKey: ['trainer', 'pt-products']}).then(onClose);

    const saveMutation = useMutation({
        mutationFn: (params) => (isEdit ? trainerPtProductsApi.update(product.id, params) : trainerPtProductsApi.store(params)),
        onSuccess: closeAfterReload,
    });

    const deleteMutation = useMutation({
        mutationFn: () => trainerPtProductsApi.destroy(product.id),
        onSuccess: closeAfterReload,
    });

    const confirmDelete = async () => {
        const isConfirmed = await showConfirm({
            title: '상품을 삭제할까요?',
            description: '삭제한 상품은 되돌릴 수 없어요.',
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate();
    };

    const isPending = saveMutation.isPending || deleteMutation.isPending;

    const closeUnlessPending = () => {
        if (!isPending) onClose();
    };

    const submitProduct = (formValues) => saveMutation.mutate({
        name: formValues.name,
        subtitle: formValues.subtitle,
        lesson_count: formValues.lessonCount,
        lesson_minutes: formValues.minutes,
        price: formValues.price,
        valid_months: formValues.validMonths,
    });

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeUnlessPending}
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="-mx-[4px] min-w-[calc(100%+8px)] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] shadow-[0px_41.203px_103.007px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <form onSubmit={handleSubmit(submitProduct)}>
                <div className="relative h-[68px] border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[17.018px] pl-[20px] dark:border-[var(--prot-dark-border-default)]">
                    <h2 id={titleId} className="font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-supporting-000000)] dark:text-[color:var(--prot-dark-text-primary)]">{isEdit ? '상품 수정' : '상품 등록'}</h2>
                    <p className={`-mt-[1.562px] font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>횟수제 개인레슨 상품</p>
                    <button type="button" onClick={onClose} disabled={isPending} aria-label="닫기" className="absolute top-[20px] right-[20.006px] block size-[21.994px] cursor-pointer touch-target disabled:cursor-default">
                        <ThemeImg className="size-[21.994px] max-w-none" src="/images/trainer-common/icon_close.svg" darkSrc="/images/trainer-common/icon_close_dark.svg" width={22} height={22} alt=""/>
                    </button>
                </div>

                <div className="mt-[20px] flex flex-col gap-[var(--prot-shared-itemspacing-16,16px)] px-[20px]">
                    <div>
                        <label htmlFor={getFieldId('name')} className={fieldLabelClassName}>상품명</label>
                        <div className={`mt-[7px] ${textInputBoxClassName}`}>
                            <input id={getFieldId('name')} type="text" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('name')} className={textInputClassName}/>
                        </div>
                    </div>

                    <div>
                        <label htmlFor={getFieldId('subtitle')} className={fieldLabelClassName}>보조문구</label>
                        <div className={`mt-[7px] ${textInputBoxClassName}`}>
                            <input id={getFieldId('subtitle')} type="text" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('subtitle')} className={textInputClassName}/>
                        </div>
                    </div>

                    <div className="flex items-start gap-[var(--prot-shared-itemspacing-16,16px)]">
                        {[
                            {fieldName: 'lessonCount', label: '레슨 횟수', unit: '회', fieldClassName: 'w-[68px] flex-none'},
                            {fieldName: 'minutes', label: '1회당 시간', unit: '분', fieldClassName: 'w-[68px] flex-none'},
                        ].map(field => (
                            <div key={field.fieldName} className={field.fieldClassName}>
                                <label htmlFor={getFieldId(field.fieldName)} className={`whitespace-nowrap ${fieldLabelClassName}`}>{field.label}</label>
                                <div className={`mt-[7px] ${unitInputBoxClassName}`}>
                                    <NumberInput control={control} name={field.fieldName} id={getFieldId(field.fieldName)} className={unitInputClassName}/>
                                    <span className={`flex-none font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{field.unit}</span>
                                </div>
                            </div>
                        ))}
                        <div className="min-w-0 flex-1">
                            <label htmlFor={getFieldId('price')} className={`whitespace-nowrap ${fieldLabelClassName}`}>판매 가격</label>
                            <div className={`mt-[7px] ${unitInputBoxClassName}`}>
                                <NumberInput control={control} name="price" id={getFieldId('price')} maxLength={PRICE_MAX_LENGTH} formatValue={formatPrice} className={unitInputClassName}/>
                                <span className={`flex-none font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>원</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label htmlFor={getFieldId('validMonths')} className={fieldLabelClassName}>유효 기간 (개월)</label>
                        <div className={`mt-[7px] ${textInputBoxClassName}`}>
                            <NumberInput control={control} name="validMonths" id={getFieldId('validMonths')} className={textInputClassName}/>
                        </div>
                    </div>
                </div>

                <div className="mt-[20px] flex h-[68px] items-start justify-end gap-[4.185px] border-t-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pt-[11.054px] pr-[20.814px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    {isEdit ? (
                        <>
                            <button type="button" onClick={confirmDelete} disabled={isPending} className={`disabled:cursor-default flex h-[44px] w-[75px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[17.168px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-bold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)] ${labelClassName}`}>
                                <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_delete.svg" darkSrc="/images/trainer-products/icon_delete_dark.svg" width={16} height={16} alt=""/>
                                삭제
                            </button>
                            <button type="submit" disabled={!canSubmit || isPending} className={`w-[128px] gap-[8px] disabled:cursor-default ${canSubmit ? submitButtonClassName : disabledSubmitButtonClassName}`}>
                                <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                                변경사항 저장
                            </button>
                        </>
                    ) : (
                        <button type="submit" disabled={!canSubmit || isPending} className={`w-[99.502px] gap-[var(--prot-shared-itemspacing-7,7px)] disabled:cursor-default ${canSubmit ? submitButtonClassName : disabledSubmitButtonClassName}`}>
                            <span className="relative size-[10.502px] flex-none">
                                <ThemeImg className="absolute -top-[1px] -left-[1px] size-[12.502px] max-w-none" src="/images/trainer-products/icon_plus.svg" darkSrc="/images/trainer-products/icon_plus_dark.svg" width={12} height={12} alt=""/>
                            </span>
                            상품 등록
                        </button>
                    )}
                </div>
            </form>
        </CenterModal>
    );
}
