'use client';

import {useEffect, useId} from "react";
import {useController, useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import PtPeriodChoice from "@/components/app/PtPeriodChoice";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";
import {extractNumber, formatNumber, limitString} from "@/lib/util/utils";
import {PT_PRODUCT_COUNT_MAX_LENGTH, PT_PRODUCT_TEXT_MAX_LENGTH} from "@/lib/util/constants";
import {labelClassName} from "@/components/app/commonClassNames";
import {isMonthlyProduct, PT_VALID_DAYS_MAX} from "@/lib/util/ptPeriod";

// 개별 PT 등록, 수정 가운데 모달. Figma 상품등록(1:15072, 다크 31:31464), 상품수정(1:15020, 다크 31:31510) 350x512.055 기준
// 두 모달은 제목과 아래 버튼(상품 등록 / 삭제, 변경사항 저장)만 다르다
// Figma 프로토타입: 상품 등록하기, 수정하기가 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT). 딤은 검정 65% 이고 눌러도 닫히지 않는다(배경 클릭 NONE)
// X, 상품 등록, 변경사항 저장, 삭제가 Figma 연결대로 모달을 닫는다(CLOSE). 상품 등록, 변경사항 저장, 삭제는 API 가 성공한 뒤에 닫는다
//   상품 등록 POST /api/trainer/pt-products, 변경사항 저장 PATCH /api/trainer/pt-products/{id}, 삭제 DELETE /api/trainer/pt-products/{id} (10 화면별 API 85)
//   삭제는 되돌릴 수 없어 확인 창(Figma 1876:52941)에서 [상품 삭제] 를 누를 때만 지운다
//   성공하면 상품 목록(['trainer', 'pt-products'])을 다시 받은 뒤 닫고, 저장은 완료 창을 띄우고 그동안 버튼을 누를 수 없게 둔다. 실패하면 서버 문구를 axiosInstance 가 알림으로 띄우고 모달을 그대로 둔다
// Figma 모달은 390 화면에서 350px (양옆 20px) 이다. 가운데 모달 틀은 양옆 24px 이라 모달을 양옆 4px 씩 넓힌다
// 등록은 비워서 시작하고(Figma 값은 입력 예시), 수정은 고른 상품의 값을 채워서 시작한다. 모달은 닫혀도 그려져 있어서 열 때마다 처음 값으로 되돌린다
// Figma 에 필수 표시가 없다. 문의/건의처럼 Figma 가 값을 그려 둔 입력칸은 채워야 상품 등록, 변경사항 저장을 누를 수 있다. 소개(subtitle)는 비워도 된다
// 레슨 횟수, 1회당 시간, 판매 가격, 유효 기간은 숫자만 받는다. 판매 가격은 보이는 값에 천 단위 쉼표를 넣고 값은 숫자만 둔다

const emptyValues = {
    name: '',
    subtitle: '',
    lessonCount: '',
    minutes: '',
    price: '',
    validMonths: '',
    hasPeriod: true,
    validDays: '',
};

// 판매 가격은 비워도 누를 수 있고, 누르면 입력해 달라는 창을 띄운다 (Figma 1838:16935)
const requiredFieldNames = ['name', 'lessonCount', 'minutes'];

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const fieldLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

// PROT / Input / Patterns. 테두리 1.717px. 다크 시안은 레슨 횟수, 1회당 시간 칸만 테두리가 border-default(#3d3d3d) 이고 나머지 네 칸은 border-control(#858585) 이라 많은 쪽으로 통일한다
const inputBoxClassName = 'flex w-full items-center rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]';

const inputClassName = `h-[20px] w-full min-w-0 bg-transparent font-semibold outline-none ${bodySmallClassName}`;

// Kind=Input 5 (수업명, 소개, 유효 기간). Figma 는 테두리를 포함해 안쪽 12px 이라 테두리 안쪽 여백이 12px 이다. 밝은 시안 글자는 muted-contrast(#666) 다
const textInputBoxClassName = `h-[44.018px] px-[12px] ${inputBoxClassName}`;
const textInputClassName = `${inputClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-primary)]`;

// Kind=Input 6 (레슨 횟수, 1회당 시간, 판매 가격). Figma 는 테두리를 빼고 바깥에서 14px 이라 테두리 안쪽 여백은 12.283px 이다. 단위는 오른쪽 끝에 붙는다
const unitInputBoxClassName = `h-[48px] px-[12.283px] ${inputBoxClassName}`;
const unitInputClassName = `${inputClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 아래 띠 버튼 (PROT / Controls / Patterns, Kind=Add primary, Save). 다크 시안은 그림자가 없다
const submitButtonClassName = `flex h-[44px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] bg-[var(--prot-color-brand-primary)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

// 다 채우기 전 모습. 버튼 세트에 Disabled 변형이 없어서 공용 비활성 주 버튼(disabledPrimaryButtonClassName)의 바탕, 글자색, 굵기를 쓰고 크기, 모서리는 그대로 둔다
// 흰 아이콘(다크 시안은 #b8b8b8)은 밝기를 낮춰 비활성 글자색(#7a7a7a, 다크 #999)에 맞춘다
const disabledSubmitButtonClassName = `flex h-[44px] flex-none items-center justify-center rounded-[17.168px] bg-[var(--prot-color-supporting-e6e8ec)] font-semibold whitespace-nowrap text-[#7a7a7a] dark:bg-[#333] dark:text-[#999] [&_img]:brightness-[0.478] dark:[&_img]:brightness-[0.832] ${labelClassName}`;

// 판매 가격은 쉼표를 넣어 보여 준다. 비어 있으면 빈칸으로 둔다 (formatNumber 는 빈 값을 0 으로 보여 준다)
const formatPrice = (price) => price === '' ? '' : formatNumber(price);

// 판매 가격에 받을 수 있는 최대 자릿수. 백엔드 max_digits:10 이라 10자리다 (레슨 횟수, 1회당 시간, 유효 기간은 PT_PRODUCT_COUNT_MAX_LENGTH)
// 판매 가격이 10자리보다 길면 쉼표를 넣는 숫자 변환이 큰 수를 정확히 담지 못한다
const PRICE_MAX_LENGTH = 10;

// 숫자만 받는 입력칸. 값은 숫자만 두고(최대 maxLength 자리), formatValue 로 보이는 값을 바꾼다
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

// isOpen: 열림 여부, onClose: 닫기
// product: 수정할 상품 (GET /api/trainer/pt-products 의 한 행). 없으면 상품 등록 모달
// openDialog: 확인 창, onSaved(isEdit, 보낸 값): 저장한 뒤 창
export default function ProductFormModal({isOpen, onClose, product, openDialog, onSaved}) {
    const isEdit = product !== null;
    const queryClient = useQueryClient();
    const {register, control, reset, watch, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = watch();
    // 일수 상품이 생기기 전에 만든 개월 상품은 개월 그대로 고친다. 새 상품은 일수 또는 기간 없음이다
    const isMonthly = isEdit && isMonthlyProduct(product);
    const hasPeriodInput = isMonthly ? values.validMonths !== '' : !values.hasPeriod || (Number(values.validDays) >= 1 && Number(values.validDays) <= PT_VALID_DAYS_MAX);
    const canSubmit = requiredFieldNames.every(fieldName => values[fieldName].trim() !== '') && hasPeriodInput;
    const titleId = useId();
    const fieldIdPrefix = useId();
    const getFieldId = (fieldName) => `${fieldIdPrefix}-${fieldName}`;

    // 열 때마다 등록은 빈칸, 수정은 고른 상품의 값으로 시작한다
    useEffect(() => {
        if (!isOpen) return;
        if (!isEdit) {
            reset(emptyValues);
            return;
        }
        // 입력칸 값은 숫자도 글자로 둔다. 보조문구는 비운 상품이면 빈칸이다
        reset({
            name: product.name,
            subtitle: product.subtitle ?? '',
            lessonCount: String(product.lesson_count),
            minutes: String(product.lesson_minutes),
            price: String(product.price),
            validMonths: String(product.valid_months),
            hasPeriod: product.valid_days !== 0,
            validDays: product.valid_days ? String(product.valid_days) : '',
        });
    }, [isOpen, isEdit, product, reset]);

    // 상품 목록을 다시 받은 뒤 닫는다
    const closeAfterReload = () => queryClient.invalidateQueries({queryKey: ['trainer', 'pt-products']}).then(onClose);

    const saveMutation = useMutation({
        mutationFn: (params) => (isEdit ? trainerPtProductsApi.update(product.id, params) : trainerPtProductsApi.store(params)),
        onSuccess: (response, params) => closeAfterReload().then(() => onSaved(isEdit, params)),
    });

    const deleteMutation = useMutation({
        mutationFn: () => trainerPtProductsApi.destroy(product.id),
        onSuccess: closeAfterReload,
    });

    const confirmDelete = () => openDialog({
        title: '상품을 삭제할까요?',
        description: `${product.name} 상품을 목록에서 삭제해요.\n기존 구매 내역은 그대로 남아요.`,
        confirmLabel: '상품 삭제',
        cancelLabel: '취소',
        onConfirm: () => deleteMutation.mutate(),
    });

    // 저장, 삭제가 끝나 목록을 다시 받을 때까지 모달의 버튼과 닫기를 잠근다 (끝난 뒤 모달을 닫으므로 그 사이 닫고 다른 상품을 열면 그 모달이 닫힌다)
    const isPending = saveMutation.isPending || deleteMutation.isPending;

    // 기기 뒤로가기(CenterModal onClose)도 X 버튼처럼 저장, 삭제하는 동안은 닫지 않는다
    const closeUnlessPending = () => {
        if (!isPending) onClose();
    };

    // 보조문구를 비우면 빈 글자로 보내고 서버가 null 로 저장한다
    const submitProduct = (formValues) => Number(formValues.price) > 0 ? saveMutation.mutate({
        name: formValues.name,
        subtitle: formValues.subtitle,
        lesson_count: formValues.lessonCount,
        lesson_minutes: formValues.minutes,
        price: formValues.price,
        ...(isMonthly ? {valid_months: formValues.validMonths} : {valid_days: formValues.hasPeriod ? formValues.validDays : 0}),
    }) : openDialog({
        title: '판매 가격을 입력해 주세요',
        description: '상품을 등록하려면 판매 가격을\n0원보다 큰 금액으로 입력해 주세요.',
        confirmLabel: '가격 입력하기',
        onConfirm: () => setTimeout(() => document.getElementById(getFieldId('price'))?.focus(), 300),
        cancelLabel: '취소',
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
                    <h2 id={titleId} className="font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-supporting-000000)] dark:text-[color:var(--prot-dark-text-primary)]">{isEdit ? '개별 PT 수정' : '개별 PT 등록'}</h2>
                    <p className={`-mt-[1.562px] font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>회원에게 판매할 나의 수업이에요.</p>
                    <button type="button" onClick={onClose} disabled={isPending} aria-label="닫기" className="absolute top-[20px] right-[20.006px] block size-[21.994px] cursor-pointer touch-target disabled:cursor-default">
                        <ThemeImg className="size-[21.994px] max-w-none" src="/images/trainer-common/icon_close.svg" darkSrc="/images/trainer-common/icon_close_dark.svg" width={22} height={22} alt=""/>
                    </button>
                </div>

                <div className="mt-[20px] flex flex-col gap-[var(--prot-shared-itemspacing-16,16px)] px-[20px]">
                    <div>
                        <label htmlFor={getFieldId('name')} className={fieldLabelClassName}>수업명</label>
                        <div className={`mt-[7px] ${textInputBoxClassName}`}>
                            <input id={getFieldId('name')} type="text" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('name')} className={textInputClassName}/>
                        </div>
                    </div>

                    <div>
                        <label htmlFor={getFieldId('subtitle')} className={fieldLabelClassName}>소개</label>
                        <div className={`mt-[7px] ${textInputBoxClassName}`}>
                            <input id={getFieldId('subtitle')} type="text" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('subtitle')} className={textInputClassName}/>
                        </div>
                    </div>

                    {/* 레슨 횟수, 1회당 시간은 68px 고정 폭이고 판매 가격이 남은 폭을 채운다. 단위는 Figma 처럼 칸 오른쪽 끝에 둔다 */}
                    <div className="flex items-start gap-[var(--prot-shared-itemspacing-16,16px)]">
                        {[
                            {fieldName: 'lessonCount', label: '수업 횟수', unit: '회', fieldClassName: 'w-[68px] flex-none'},
                            {fieldName: 'minutes', label: '수업 시간', unit: '분', fieldClassName: 'w-[68px] flex-none'},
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

                    <div className="flex items-center justify-between gap-[12px]">
                        <span className={fieldLabelClassName}>회당 단가</span>
                        <span className={`font-extrabold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{Number(values.price) > 0 && Number(values.lessonCount) > 0 ? `${formatNumber(Math.round(values.price / values.lessonCount))}원` : '-'}</span>
                    </div>

                    {isMonthly ? (
                        <div>
                            <label htmlFor={getFieldId('validMonths')} className={fieldLabelClassName}>유효 기간 (개월)</label>
                            <div className={`mt-[7px] ${textInputBoxClassName}`}>
                                <NumberInput control={control} name="validMonths" id={getFieldId('validMonths')} className={textInputClassName}/>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <PtPeriodChoice hasPeriod={values.hasPeriod} onChange={hasPeriod => setValue('hasPeriod', hasPeriod)}/>
                            {values.hasPeriod && (
                                <>
                                    <label htmlFor={getFieldId('validDays')} className={`mt-[10px] ${fieldLabelClassName}`}>유효 기간 (일, 시작일 포함, 최대 {PT_VALID_DAYS_MAX}일)</label>
                                    <div className={`mt-[7px] ${textInputBoxClassName}`}>
                                        <NumberInput control={control} name="validDays" id={getFieldId('validDays')} maxLength={String(PT_VALID_DAYS_MAX).length} className={textInputClassName}/>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* 아래 버튼 띠. 버튼은 띠 오른쪽 20.81px 에 붙는다 */}
                <div className="mt-[20px] flex h-[68px] items-start justify-end gap-[4.185px] border-t-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pt-[11.054px] pr-[20.814px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    {isEdit ? (
                        <>
                            {/* PROT / Controls / Patterns (Kind=Delete) */}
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
                            {/* Figma + 는 10.502px 자리에 선 두께만큼 넓은 12.502px 그림이다 */}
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
