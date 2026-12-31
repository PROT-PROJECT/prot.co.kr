'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import SwitchTrack from "@/components/app/SwitchTrack";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import ownerCenterPtProductsApi from "@/lib/api/owner/ownerCenterPtProductsApi";
import {confirmRetrySave, showAlert, showConfirm} from "@/lib/util/dialog";
import {extractNumber, formatDate, formatNumber, limitString} from "@/lib/util/utils";
import {PT_PRODUCT_TEXT_MAX_LENGTH} from "@/lib/util/constants";
import {
    bodySmallClassName,
    borderColorClassName,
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
    modalUnitClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 센터 공통 PT 상품 추가·수정 (Figma 1876:29203, 설정 09 의 이벤트 진행·종료). 입력 안내창 문구는 Figma 15 상품
export const centerPtProductsQueryKey = ['owner', 'center-pt-products'];

// 서버 상한
const maxValidMonths = 120;
const maxUnitPrice = 100000000;

export const eventStatusLabels = {SCHEDULED: '예정', ACTIVE: '진행 중', ENDED: '이벤트 종료'};

const emptyValues = {name: '', validMonths: '', lessonCount: '', unitPrice: '', lessonMinutes: '', eventEnabled: false, startedOn: '', endedOn: '', bonusCount: ''};

const getFormValues = product => {
    if (!product) return emptyValues;
    const {event} = product;
    return {
        name: product.name,
        validMonths: String(product.valid_months),
        lessonCount: String(product.lesson_count),
        unitPrice: String(product.unit_price),
        lessonMinutes: String(product.lesson_minutes ?? ''),
        eventEnabled: event !== null && event.status !== 'ENDED',
        startedOn: event?.started_on ?? '',
        endedOn: event?.ended_on ?? '',
        bonusCount: event ? String(event.bonus_count) : '',
    };
};

const toParams = (values, product, hasLessonMinutes) => {
    const params = {
        name: values.name.trim(),
        valid_months: Number(values.validMonths),
        lesson_count: Number(values.lessonCount),
        unit_price: Number(values.unitPrice),
        ...(hasLessonMinutes && {lesson_minutes: Number(values.lessonMinutes)}),
    };
    if (values.eventEnabled) {
        return {...params, event_enabled: 1, event_started_on: values.startedOn, event_ended_on: values.endedOn, bonus_count: Number(values.bonusCount)};
    }
    // 예정 이벤트를 끄면 지운다. 진행 중 이벤트는 저장 뒤 끝내고(기록을 남긴다), 끝난 이벤트는 그대로 둔다
    return product?.event?.status === 'SCHEDULED' ? {...params, event_enabled: 0} : params;
};

export default function SettingsCenterPtProductModal({isOpen, onClose, product, hasLessonMinutes}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const isEdit = product !== null;
    const titleId = `${fieldId}-title`;
    const event = product?.event ?? null;
    const lessonCount = Number(values.lessonCount);
    const unitPrice = Number(values.unitPrice);
    const price = lessonCount * unitPrice;
    const totalCount = lessonCount + Number(values.bonusCount);
    // 끝났거나 끄면 끝낼 이벤트는 기록이 남으므로 꺼 둔 채로도 값을 보여 준다
    const showsEventFields = values.eventEnabled || event?.status === 'ENDED' || event?.status === 'ACTIVE';

    const saveMutation = useMutation({
        mutationFn: async formValues => {
            if (!isEdit) return ownerCenterPtProductsApi.store(toParams(formValues, null, hasLessonMinutes), {skipAlert: true});
            await ownerCenterPtProductsApi.update(product.id, toParams(formValues, product, hasLessonMinutes), {skipAlert: true});
            if (!formValues.eventEnabled && product.event?.status === 'ACTIVE') {
                await ownerCenterPtProductsApi.endEvent(product.id, {skipAlert: true}).catch(error => {
                    throw Object.assign(error, {isEndEventFailed: true});
                });
            }
        },
        onError: (error, formValues) => {
            queryClient.invalidateQueries({queryKey: centerPtProductsQueryKey});
            if (error.isEndEventFailed) {
                onClose();
                showAlert({title: '이벤트를 종료하지 못했습니다', description: '상품 정보는 저장했어요. 목록에서 이벤트 상태를 확인한 뒤 다시 시도해 주세요.'});
                return;
            }
            confirmRetrySave(error, isEdit ? () => saveMutation.mutate(formValues) : null);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: centerPtProductsQueryKey});
            onClose();
            showAlert({title: '공통 PT 상품을 저장했습니다', description: '현장 결제와 회원 앱에서 고르는 기능은 아직 준비 중이에요.'});
        },
    });
    const canSubmit = values.name.trim() !== '' && Number(values.validMonths) >= 1 && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    useEffect(() => {
        if (isOpen) reset(getFormValues(product));
    }, [isOpen, product, reset]);

    const focusField = name => document.getElementById(`${fieldId}-${name}`)?.focus();

    const submit = async formValues => {
        if (!(Number(formValues.lessonCount) >= 1)) {
            await showAlert({title: '기본 횟수를 입력해 주세요', description: '공통 PT 상품은 기본 횟수가 1회 이상이어야 해요.', buttonLabel: '횟수 입력'});
            focusField('lessonCount');
            return;
        }
        if (formValues.unitPrice === '') {
            if (await showConfirm({title: '회당 단가를 확인해 주세요', description: '센터 공통 PT의 회당 단가를 입력하면 기본 횟수에 맞춰 판매가가 계산됩니다.', confirmLabel: '단가 입력', cancelLabel: '취소'})) focusField('unitPrice');
            return;
        }
        if (Number(formValues.validMonths) > maxValidMonths) {
            await showAlert({title: '이용 기간을 확인해 주세요', description: `이용 기간은 ${maxValidMonths}개월까지 입력할 수 있어요.`, buttonLabel: '기간 입력'});
            focusField('validMonths');
            return;
        }
        if (Number(formValues.unitPrice) > maxUnitPrice) {
            await showAlert({title: '회당 단가를 확인해 주세요', description: `회당 단가는 ${formatNumber(maxUnitPrice)}원까지 입력할 수 있어요.`, buttonLabel: '단가 입력'});
            focusField('unitPrice');
            return;
        }
        if (hasLessonMinutes && !(Number(formValues.lessonMinutes) >= 1)) {
            await showAlert({title: '1회 수업 시간을 입력해 주세요', description: '수업 한 번이 몇 분인지 분 단위로 입력해 주세요.', buttonLabel: '시간 입력'});
            focusField('lessonMinutes');
            return;
        }
        if (formValues.eventEnabled && (formValues.startedOn === '' || formValues.endedOn === '' || formValues.endedOn < formValues.startedOn || !(Number(formValues.bonusCount) >= 1))) {
            await showAlert({title: '기간과 추가 횟수를 확인해 주세요', description: '종료일은 시작일보다 빠를 수 없습니다. 추가 횟수는 1회 이상 입력해 주세요.', buttonLabel: '이벤트 수정'});
            return;
        }
        saveMutation.mutate(formValues);
    };

    const toggleEvent = () => {
        const next = !values.eventEnabled;
        setValue('eventEnabled', next);
        // 끝난 이벤트를 다시 켜면 지난 날짜를 비운다
        if (next && event?.status === 'ENDED') {
            setValue('startedOn', '');
            setValue('endedOn', '');
            setValue('bonusCount', '');
        }
        // 진행 중 이벤트를 끄면 끝내기만 하고 고친 값은 저장하지 않으므로, 저장된 값으로 되돌린다
        if (!next && event?.status === 'ACTIVE') {
            const saved = getFormValues(product);
            setValue('startedOn', saved.startedOn);
            setValue('endedOn', saved.endedOn);
            setValue('bonusCount', saved.bonusCount);
        }
    };

    const countField = (name, label, unit, maxLength) => (
        <div className="min-w-0">
            <label htmlFor={`${fieldId}-${name}`} className={modalFieldLabelClassName}>{label}</label>
            <div className="relative">
                <input
                    id={`${fieldId}-${name}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={name === 'bonusCount' && !values.eventEnabled}
                    {...register(name, {onChange: change => setValue(name, limitString(extractNumber(change.target.value), maxLength))})}
                    className={`pr-[39px] pl-[12px] text-right disabled:opacity-60 ${modalInputClassName}`}
                />
                <span className={`right-[10px] ${modalUnitClassName}`}>{unit}</span>
            </div>
        </div>
    );

    return (
        <CenterModal isOpen={isOpen} onClose={closeModal} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={`${modalPanelClassName} max-w-[544px]!`}>
            <div className={`pb-[14px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{isEdit ? '공통 PT 상품 수정' : '공통 PT 상품 추가'}</h2>
                <p className={modalDescriptionClassName}>
                    {values.lessonCount === '' || values.unitPrice === '' ? '센터에서 함께 파는 횟수제 PT 상품' : `${formatNumber(lessonCount)}회 × ${formatNumber(unitPrice)}원 · 판매가 ${formatNumber(price)}원`}
                </p>
            </div>

            <div className="px-[24px] pt-[18px]">
                <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-[12px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-name`} className={modalFieldLabelClassName}>상품명</label>
                        <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder="예) 공통 PT 20회권" maxLength={PT_PRODUCT_TEXT_MAX_LENGTH} {...register('name')} className={`px-[12px] ${modalInputClassName}`}/>
                    </div>
                    {countField('validMonths', '이용 기간', '개월', 3)}
                </div>
                {/* 1회 수업 시간은 시안에 없는 예비 시안 */}
                <div className={`mt-[13px] grid gap-[12px] ${hasLessonMinutes ? 'grid-cols-[120px_minmax(0,1fr)_120px]' : 'grid-cols-[120px_minmax(0,1fr)]'}`}>
                    {countField('lessonCount', '기본 횟수', '회', 3)}
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-unitPrice`} className={modalFieldLabelClassName}>회당 단가</label>
                        <OwnerPriceInput control={control} name="unitPrice" id={`${fieldId}-unitPrice`}/>
                    </div>
                    {hasLessonMinutes && countField('lessonMinutes', '1회 수업 시간', '분', 3)}
                </div>

                <div className={`mt-[18px] border-t pt-[14px] ${borderColorClassName}`}>
                    <div className="flex items-center justify-between gap-[12px]">
                        <div className="flex min-w-0 items-center gap-[8px]">
                            <span className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>이벤트 상품</span>
                            {event && <span className={`rounded-[6px] bg-[var(--prot-color-supporting-0f172a-alpha-7)] px-[8px] py-[2px] font-bold dark:bg-[var(--prot-dark-surface-selected)] ${captionClassName} ${secondaryTextClassName}`}>{eventStatusLabels[event.status]}</span>}
                        </div>
                        <button type="button" role="switch" aria-checked={values.eventEnabled} aria-label="이벤트 상품" onClick={toggleEvent} className="flex-none cursor-pointer rounded-full">
                            <SwitchTrack isOn={values.eventEnabled} size="small"/>
                        </button>
                    </div>

                    {/* 오늘 시작한 이벤트는 어제까지 남길 기간이 없어 서버가 기록을 지운다 */}
                    {!values.eventEnabled && event?.status === 'ACTIVE' && event.started_on === formatDate(new Date()) && <p className={`mt-[10px] ${modalDescriptionClassName}`}>오늘 시작한 이벤트는 끄고 저장하면 기록이 남지 않아요.</p>}
                    {!showsEventFields && <p className={`mt-[10px] ${modalDescriptionClassName}`}>이벤트 기간과 추가 횟수를 설정할 수 있습니다.</p>}
                    {showsEventFields && (
                        <>
                            <div className="mt-[10px] grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px] gap-[10px]">
                                <label className={modalFieldLabelClassName}>시작일<input type="date" disabled={!values.eventEnabled} {...register('startedOn')} className={`block px-[10px] disabled:opacity-60 ${modalInputClassName}`}/></label>
                                <label className={modalFieldLabelClassName}>종료일<input type="date" min={values.startedOn || undefined} disabled={!values.eventEnabled} {...register('endedOn')} className={`block px-[10px] disabled:opacity-60 ${modalInputClassName}`}/></label>
                                {countField('bonusCount', '추가 횟수', '회', 3)}
                            </div>
                            {lessonCount > 0 && Number(values.bonusCount) > 0 && values.unitPrice !== '' && (
                                <div className={`mt-[10px] flex items-center justify-between gap-[12px] rounded-[10px] px-[12px] py-[10px] ${values.eventEnabled ? 'bg-[rgba(245,67,54,0.08)]' : 'bg-[var(--prot-color-supporting-fafbfd)] dark:bg-[var(--prot-dark-background-secondary)]'} ${bodySmallClassName} ${primaryTextClassName}`}>
                                    <span className="min-w-0 font-semibold">{`기본 ${lessonCount}회 + 추가 ${Number(values.bonusCount)}회 · 회당 ${formatNumber(Math.round(price / totalCount))}원`}</span>
                                    <span className="flex-none font-extrabold">{`총 ${totalCount}회`}</span>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(submit)} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    {isEdit ? '상품 수정' : '상품 추가'}
                </button>
            </div>
        </CenterModal>
    );
}
