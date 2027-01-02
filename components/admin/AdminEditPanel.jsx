'use client';

import {useEffect, useId, useRef, useState} from "react";
import {Controller, useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery} from "@tanstack/react-query";
import {useDispatch, useSelector} from "react-redux";
import {actions} from "@/app/store";
import Img from "@/components/Img";
import BusinessNumberInput from "@/components/BusinessNumberInput";
import ContactInput from "@/components/ContactInput";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import SidePanel from "@/components/owner/SidePanel";
import OwnerPanelHeader from "@/components/owner/OwnerPanelHeader";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import ControlledInputEditor from "@/components/ControlledInputEditor";
import {
    adminCancelButtonClassName,
    adminDangerButtonClassName,
    adminFieldErrorClassName,
    adminFieldHintClassName,
    adminFieldLabelClassName,
    adminInputClassName,
    adminInvalidEditorClassName,
    adminInvalidInputClassName,
    adminInvalidTextareaClassName,
    adminReadonlyClassName,
    adminSaveButtonClassName,
    adminTextareaClassName,
} from "@/components/admin/adminClassNames";
import {borderColorClassName, bodySmallClassName, dialogTitleClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useImageAttachments, {toImageParams} from "@/hooks/useImageAttachments";
import axiosInstance from "@/lib/util/axiosInstance";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {editorHtmlToText, formatDate, formatDateTime, hasEditorContent} from "@/lib/util/utils";
import PasswordInput from "@/components/app/PasswordInput";

export const getAdminItemQueryKey = (url, itemId) => [url, 'show', itemId];

const editableTypes = ['text', 'password', 'number', 'textarea', 'select', 'date', 'datetime', 'switch', 'checkboxes', 'images', 'contact', 'businessNumber', 'editor'];

const itemOnlyTypes = ['readonly', 'info', 'custom'];

const flattenFields = fields => fields.flatMap(field => (field.type === 'pair' ? field.fields : [field]));

const toKeptImages = images => images.map(image => ({key: `kept-${image.id}`, id: image.id, url: image.url, file: null}));

// 그 행의 서버 값
const getItemValue = (field, item) => (field.getItemValue ? field.getItemValue(item) : item[field.key]);

const isSameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const toInputValue = (field, value) => {
    if (field.toInput) return field.toInput(value);
    if (field.type === 'switch') return value === 1;
    if (field.type === 'checkboxes') return value ?? [];
    if (field.type === 'images') return toKeptImages(value ?? []);
    if (value === null || value === undefined) return '';
    if (field.type === 'date') return formatDate(value);
    if (field.type === 'datetime') return formatDateTime(value).replace(' ', 'T');
    return String(value);
};

// 서버에 보내는 값. 스위치는 1, 0 이고 시각은 서버가 저장하는 형식 'YYYY-MM-DD HH:mm:ss' 다 (대표 웹 공지 예약 발행 시각과 같다). 비운 시각은 빈 글자라 서버가 null 로 받는다
// 빈 배열은 FormData 에서 키가 빠져 서버가 그대로 두므로, 고른 것이 없는 칸은 null 을 보내 비운다
const toPayloadValue = (field, value, formValues) => {
    if (field.toPayload) return field.toPayload(value, formValues);
    if (field.type === 'switch') return value ? 1 : 0;
    if (field.type === 'checkboxes') return value.length > 0 ? value : null;
    if (field.type === 'images') return toImageParams(value);
    if (field.type === 'datetime') return value === '' ? '' : `${value.replace('T', ' ')}:00`;
    return value;
};

// 그 칸의 서버 오류 문구. 배열 칸(공지 사진 imgs, 노출 대상 audiences)은 항목 오류(imgs.0)로 오므로 그 칸 이름으로 시작하는 첫 오류를 쓴다
const getFieldError = (serverErrors, key) => {
    if (serverErrors[key]) return serverErrors[key][0];

    const itemError = Object.entries(serverErrors).find(([errorKey]) => errorKey.startsWith(`${key}.`));
    return itemError ? itemError[1][0] : undefined;
};

const isFilledValue = (field, value) => {
    if (field.type === 'switch') return true;
    if (field.type === 'checkboxes' || field.type === 'images') return value.length > 0;
    // 에디터는 빈 본문도 '<p><br></p>' 같은 HTML 이다
    if (field.type === 'editor') return hasEditorContent(value);
    return value !== '';
};

const thumbnailClassName = `relative size-[72px] flex-none overflow-hidden rounded-[12px] border ${borderColorClassName}`;

// 여러 장 사진 칸. 사진마다 ✕ 로 빼고, 남은 자리만큼 더한다. 고친 사진 목록은 onChange 로 폼에 넘긴다
function AdminImagesField({initialImages, maxCount, label, onChange}) {
    const {images, addFiles, removeImage} = useImageAttachments({initialImages, maxCount, exceedMessage: `사진은 ${maxCount}장까지 올릴 수 있어요.`});

    useEffect(() => {
        onChange(images);
        // onChange 는 폼 칸의 값 바꾸기라 사진 목록이 바뀔 때만 부른다
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [images]);

    return (
        <div className="flex flex-wrap gap-[8px]">
            {images.map(image => (
                <div key={image.key} className={thumbnailClassName}>
                    <Img className="size-full object-cover" src={image.url} alt=""/>
                    <button type="button" aria-label="사진 빼기" onClick={() => removeImage(image.key)} className="absolute top-[4px] right-[4px] flex size-[20px] cursor-pointer items-center justify-center rounded-full bg-[rgba(0,0,0,0.55)] text-[11px] leading-none text-white">✕</button>
                </div>
            ))}
            {images.length < maxCount && (
                <label className={`${thumbnailClassName} flex cursor-pointer flex-col items-center justify-center gap-[2px] font-semibold ${labelClassName} ${secondaryTextClassName}`}>
                    <input type="file" multiple accept={IMAGE_UPLOAD_ACCEPT} aria-label={`${label} 더하기`} onChange={addFiles} className="sr-only"/>
                    <span aria-hidden="true" className="text-[20px] leading-none">+</span>
                    <span className="text-[12px] leading-[18px]">{images.length}/{maxCount}</span>
                </label>
            )}
        </div>
    );
}

function AdminField({field, fieldId, register, control, error, isReadonly, item, value, openSequence}) {
    const inputId = `${fieldId}-${field.key}`;
    const label = (
        <span className={adminFieldLabelClassName}>
            {field.label}
            {field.required && field.type !== 'switch' && !isReadonly && <span className="text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">*</span>}
            {field.maxLength && !isReadonly && <small className={`font-normal ${adminFieldHintClassName}`}>{field.maxLength}자까지</small>}
        </span>
    );
    const hint = field.hint && <p className={`mt-[6px] ${adminFieldHintClassName}`}>{field.hint}</p>;
    const errorText = error && <p className={`mt-[6px] ${adminFieldErrorClassName}`}>{error}</p>;

    if (field.type === 'readonly') {
        return (
            <div className="min-w-0">
                {label}
                <div className={`mt-[6px] ${adminReadonlyClassName}`}>{field.getValue(item)}</div>
                {hint}
            </div>
        );
    }

    if (isReadonly) {
        let readonlyValue = value;
        if (field.type === 'select') readonlyValue = field.options.find(option => option.value === value)?.label ?? value;
        if (field.type === 'switch') readonlyValue = value ? '켜짐' : '꺼짐';
        if (field.type === 'checkboxes') readonlyValue = field.options.filter(option => value.includes(option.value)).map(option => option.label).join(', ');
        if (field.type === 'editor') readonlyValue = editorHtmlToText(value);
        if (field.type === 'images') {
            readonlyValue = (
                <span className="flex flex-wrap gap-[8px]">
                    {value.map(image => <span key={image.key} className={thumbnailClassName}><Img className="size-full object-cover" src={image.url} alt=""/></span>)}
                </span>
            );
        }
        return (
            <div className="min-w-0">
                {label}
                <div className={`mt-[6px] whitespace-pre-line ${adminReadonlyClassName}`}>{readonlyValue}</div>
            </div>
        );
    }

    if (field.type === 'switch') {
        return (
            <div className="min-w-0">
                <label className="flex min-w-0 cursor-pointer items-center justify-between gap-[12px]">
                    {label}
                    <input type="checkbox" {...register(field.key)} className="peer sr-only"/>
                    <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--prot-color-brand-primary)]">
                        <SwitchTrack isOn={value} size="small"/>
                    </span>
                </label>
                {hint}
                {errorText}
            </div>
        );
    }

    if (field.type === 'checkboxes') {
        return (
            <fieldset className="min-w-0">
                <legend>{label}</legend>
                <div className="mt-[6px] flex flex-wrap gap-[8px]">
                    {field.options.map(option => (
                        <label key={option.value} className={`flex h-[36px] cursor-pointer items-center rounded-[12px] border px-[12px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} has-[:checked]:border-[var(--prot-color-brand-primary)] has-[:checked]:bg-[var(--prot-color-brand-primary-alpha-4)] has-[:checked]:text-[color:var(--prot-light-brand-cta-accessible)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--prot-color-brand-primary)] dark:has-[:checked]:border-[var(--prot-dark-brand-primary)] dark:has-[:checked]:bg-[var(--prot-dark-background-secondary)] dark:has-[:checked]:text-[color:var(--prot-dark-text-primary)]`}>
                            <input type="checkbox" value={option.value} {...register(field.key)} className="sr-only"/>
                            {option.label}
                        </label>
                    ))}
                </div>
                {hint}
                {errorText}
            </fieldset>
        );
    }

    if (field.type === 'images') {
        return (
            <div className="min-w-0">
                {label}
                <div className="mt-[6px]">
                    <Controller
                        control={control}
                        name={field.key}
                        render={({field: {onChange}}) => (
                            <AdminImagesField key={openSequence} initialImages={item ? getItemValue(field, item) : []} maxCount={field.maxCount} label={field.label} onChange={onChange}/>
                        )}
                    />
                </div>
                {hint}
                {errorText}
            </div>
        );
    }

    const inputClassName = error ? adminInvalidInputClassName : adminInputClassName;
    const registerOptions = {required: field.required};
    let input;
    if (field.type === 'textarea') {
        input = <textarea id={inputId} maxLength={field.maxLength} placeholder={field.placeholder} {...register(field.key, registerOptions)} className={error ? adminInvalidTextareaClassName : adminTextareaClassName}/>;
    } else if (field.type === 'editor') {
        // 서식 줄이 패널 폭에서 두 줄로 접혀도 글 칸이 남게 높이를 둔다. 글자 색은 둘러싼 글을 따른다
        input = (
            <div className={`${primaryTextClassName} ${error ? adminInvalidEditorClassName : ''}`}>
                <ControlledInputEditor control={control} name={field.key} height={320} labelledBy={`${inputId}-label`}/>
            </div>
        );
    } else if (field.type === 'select') {
        // 칸 값은 글자라(toInputValue) 고르는 값도 글자로 맞춘다. 필수 칸을 아직 고르지 않았으면 '선택' 을 흐리게 보여 준다
        const selectOptions = field.options.map(option => ({value: String(option.value), label: option.label}));
        input = (
            <span className={`relative flex ${selectGroupClassName}`}>
                <Controller
                    control={control}
                    name={field.key}
                    rules={registerOptions}
                    render={({field: selectField}) => {
                        const selectedOption = selectOptions.find(option => option.value === selectField.value);
                        const isPlaceholderShown = selectedOption === undefined && field.required;
                        let shownLabel = '선택 안 함';
                        if (selectedOption !== undefined) shownLabel = selectedOption.label;
                        else if (field.required) shownLabel = field.placeholder ?? '선택';

                        return (
                            <OwnerSelect id={inputId} label={field.label} value={selectField.value} options={selectOptions} emptyOptionLabel={field.required ? null : '선택 안 함'} onChange={selectField.onChange} className={`flex items-center pr-[36px] text-left ${inputClassName}`}>
                                <span className={`min-w-0 truncate ${isPlaceholderShown ? 'font-normal text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-secondary)]' : ''}`}>{shownLabel}</span>
                            </OwnerSelect>
                        );
                    }}
                />
                <ThemeImg className={`pointer-events-none absolute top-[15px] right-[14px] size-[14px] ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
            </span>
        );
    } else if (field.type === 'contact') {
        input = <ContactInput control={control} name={field.key} rules={registerOptions} id={inputId} placeholder={field.placeholder} className={inputClassName}/>;
    } else if (field.type === 'businessNumber') {
        input = <BusinessNumberInput control={control} name={field.key} rules={registerOptions} id={inputId} placeholder={field.placeholder} className={inputClassName}/>;
    } else if (field.type === 'password') {
        input = <PasswordInput key={openSequence} buttonLabel={`${field.label} 보기`} id={inputId} autoComplete="new-password" maxLength={field.maxLength} placeholder={field.placeholder} {...register(field.key, registerOptions)} className={inputClassName}/>;
    } else {
        const inputType = {text: 'text', number: 'number', date: 'date', datetime: 'datetime-local'}[field.type];
        input = (
            <span className="relative flex">
                <input id={inputId} type={inputType} autoComplete="off" maxLength={field.maxLength} min={field.min} max={field.max} step={field.step} placeholder={field.placeholder} {...register(field.key, registerOptions)} className={`${inputClassName} ${field.suffix ? 'pr-[44px]' : ''}`}/>
                {field.suffix && <span className={`pointer-events-none absolute top-[12px] right-[14px] font-semibold ${labelClassName} ${tertiaryTextClassName}`}>{field.suffix}</span>}
            </span>
        );
    }

    return (
        <div className="min-w-0">
            {/* 에디터 글 칸은 contenteditable 이라 label 대신 이름 글자의 id 로 잇는다 */}
            {field.type === 'editor' ? <span id={`${inputId}-label`}>{label}</span> : <label htmlFor={inputId}>{label}</label>}
            <div className="mt-[6px]">{input}</div>
            {hint}
            {errorText}
        </div>
    );
}

export default function AdminEditPanel({url, name, config, itemId, isOpen, onClose, onChanged, onDestroy, isDestroying}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const dispatch = useDispatch();
    const serverErrors = useSelector(state => state.app.errors);
    const isCreating = itemId === null;

    // 연 차례 (열 때마다 1 씩 는다)와 연 시각, 이번에 열고 받은 행
    const [openSequence, setOpenSequence] = useState(0);
    const [openedAt, setOpenedAt] = useState(0);
    const [shownItem, setShownItem] = useState(null);
    // 패널을 열며 받은 값. 저장 직전의 값과 견줘 그사이 바뀐 칸을 가려낸다
    const openedItemRef = useRef(null);

    const itemQuery = useQuery({
        queryKey: getAdminItemQueryKey(url, itemId),
        queryFn: async () => {
            const response = await axiosInstance.get(`${url}/${itemId}`);
            return response.data.data;
        },
        enabled: isOpen && !isCreating,
    });

    useEffect(() => {
        if (!isOpen) return;
        setOpenSequence(sequence => sequence + 1);
        setOpenedAt(Date.now());
        setShownItem(null);
    }, [isOpen, itemId]);

    // 연 뒤에 새로 받은 행만 칸에 쓴다 (전에 받아 둔 행은 쓰지 않는다)
    useEffect(() => {
        if (!isOpen || isCreating || shownItem !== null || openedAt === 0) return;
        if (itemQuery.isSuccess && !itemQuery.isPlaceholderData && itemQuery.dataUpdatedAt >= openedAt) {
            openedItemRef.current = itemQuery.data;
            setShownItem(itemQuery.data);
        }
    }, [isOpen, isCreating, shownItem, openedAt, itemQuery.isSuccess, itemQuery.isPlaceholderData, itemQuery.dataUpdatedAt, itemQuery.data]);

    const item = isCreating ? null : shownItem;
    const isItemReady = isCreating || shownItem !== null;
    const isReadonly = !isCreating && isItemReady && (config.isReadonly?.(item) ?? false);

    // 값만 보여 주는 칸과 줄 묶음은 그 행이 있어야 그릴 수 있어 추가할 때는 두지 않는다
    const visibleFields = config.fields
        .filter(field => !(isCreating ? field.isEditOnly || itemOnlyTypes.includes(field.type) : field.isCreateOnly))
        .filter(field => isCreating || !isItemReady || !(field.isHidden?.(item) ?? false))
        .map(field => (field.type === 'pair' ? {...field, fields: field.fields.filter(pairField => !(isCreating ? pairField.isEditOnly : pairField.isCreateOnly))} : field));
    const editableFields = flattenFields(visibleFields).filter(field => editableTypes.includes(field.type));

    const {register, handleSubmit, reset, setValue, control, formState: {isDirty}} = useForm({defaultValues: {}});
    const values = useWatch({control});

    // 패널을 열고 그 행을 받으면 칸을 채우고 지난 서버 오류 문구를 지운다
    useEffect(() => {
        if (!isOpen || !isItemReady) return;
        reset(Object.fromEntries(editableFields.map(field => [field.key, toInputValue(field, isCreating ? field.defaultValue : getItemValue(field, item))])));
        dispatch(actions.setErrors({}));
    }, [isOpen, isItemReady, openSequence]);

    // 패널 안에서 항목이 바뀌어 새로 보이는 칸(원문 열람)은 값을 같이 채운다
    const changeItem = nextItem => {
        flattenFields(config.fields)
            .filter(field => editableTypes.includes(field.type) && field.isHidden?.(item) && !field.isHidden(nextItem))
            .forEach(field => setValue(field.key, toInputValue(field, getItemValue(field, nextItem))));
        setShownItem(nextItem);
    };

    // 저장이나 처리가 끝나면 패널을 닫고 목록을 다시 받는다
    const finishChange = () => {
        onClose();
        return onChanged();
    };

    const saveMutation = useMutation({
        mutationFn: async formValues => {
            // 열어 둔 사이 다른 곳에서 바뀐 값을 되돌리지 않게, 고치지 않은 칸은 저장 직전의 값을 보낸다
            const latest = isCreating ? null : (await axiosInstance.get(`${url}/${itemId}`)).data.data;
            // 사진은 주소가 받을 때마다 달라질 수 있어 고른 사진의 key 로 비교한다
            const toCompared = (field, input) => (field.type === 'images' ? input.map(image => image.key) : input);
            const getSentValue = field => {
                const value = formValues[field.key];
                if (latest === null) return value;
                const latestValue = toInputValue(field, getItemValue(field, latest));
                const isChangedElsewhere = !isSameValue(toCompared(field, latestValue), toCompared(field, toInputValue(field, getItemValue(field, openedItemRef.current))));
                if (isSameValue(toCompared(field, value), toCompared(field, toInputValue(field, getItemValue(field, item))))) {
                    return isChangedElsewhere ? latestValue : value;
                }
                // 사진을 고치는 사이 다른 곳에서 사진이 바뀌었으면, 그 사진이 지워지지 않게 저장을 멈춘다
                if (field.type === 'images' && isChangedElsewhere) {
                    showAlert({title: '그사이 사진이 바뀌었어요. 창을 닫았다가 다시 열어 확인해 주세요.'});
                    throw new Error('images changed');
                }
                return value;
            };
            // 다른 칸을 보고 값을 만드는 칸(toPayload)도 같은 최신 값을 본다
            const sent = {...formValues, ...Object.fromEntries(editableFields.map(field => [field.key, getSentValue(field)]))};
            const payload = Object.fromEntries(editableFields
                .filter(field => isCreating || !field.isSentOnlyWhenChanged || formValues[field.key] !== toInputValue(field, getItemValue(field, item)))
                .map(field => [field.key, toPayloadValue(field, sent[field.key], sent)]));
            return isCreating ? axiosInstance.post(url, payload) : axiosInstance.patch(config.save?.getUrl?.(item) ?? `${url}/${itemId}`, payload);
        },
        onSuccess: finishChange,
    });

    const save = async formValues => {
        const saveLabel = config.save?.label ?? '저장';
        const confirm = isCreating ? null : config.save?.getConfirm?.(item, formValues) ?? null;
        if (confirm === null || await showConfirm({...confirm, confirmLabel: saveLabel})) saveMutation.mutate(formValues);
    };

    const actionMutation = useMutation({
        mutationFn: action => axiosInstance.patch(action.getUrl(item), action.getPayload(item)),
        onSuccess: finishChange,
    });

    const runAction = async (action, label) => {
        const isConfirmed = await showConfirm({...action.getConfirm(item), confirmLabel: label});
        if (isConfirmed) actionMutation.mutate(action);
    };

    const destroy = async () => {
        const isConfirmed = await showConfirm({...config.destroy.getConfirm(item), confirmLabel: config.destroy.label, isDestructive: true});
        if (isConfirmed) onDestroy(itemId, {onSuccess: onClose});
    };

    // 칸을 채우기 전(reset 전)에는 값이 없어 저장을 막는다
    const isFormFilled = editableFields.every(field => values[field.key] !== undefined);
    const isRequiredFilled = isFormFilled && editableFields.every(field => !field.required || isFilledValue(field, values[field.key]));
    const isActionShown = isReadonly && config.action && !config.action.isHidden(item);
    const isSecondaryActionShown = !isCreating && isItemReady && config.secondaryAction && !config.secondaryAction.isHidden(item);
    const isDestroyShown = !isCreating && isItemReady && config.destroy && !(config.destroy.isHidden?.(item) ?? false);

    const renderField = field => (
        <AdminField
            key={field.key ?? field.label}
            field={field}
            fieldId={fieldId}
            register={register}
            control={control}
            error={getFieldError(serverErrors, field.key)}
            isReadonly={isReadonly}
            item={item}
            value={values[field.key]}
            openSequence={openSequence}
        />
    );

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick={!isDirty}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex w-[480px] flex-col bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-background-main)]"
        >
            <OwnerPanelHeader onClose={onClose} className="pl-[24px]">
                <div className="mt-[16px] min-w-0 flex-1">
                    <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{isCreating ? config.createTitle : config.title}</h2>
                    {!isCreating && (
                        isItemReady
                            ? <p className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{config.getSubtitle(item)}</p>
                            : <Skeleton className="mt-[3px] h-[14px] w-[96px] rounded-[4px]"/>
                    )}
                </div>
            </OwnerPanelHeader>

            <form onSubmit={handleSubmit(save)} className="flex min-h-0 flex-1 flex-col">
                {/* 스위치, 여러 개 고르는 칸의 숨긴 체크박스(sr-only)가 패널(SidePanel) 기준으로 놓이면 입력 영역 아래로 나가 패널 전체에 스크롤이 생겨서,
                    스크롤바가 두 개 붙어 나오고 패널을 내리면 헤더와 하단 버튼 줄이 밀려난다. 입력 영역을 기준(relative)으로 두어 그 안에 놓이게 한다 (사용자 지시 12-01) */}
                <div className="relative flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto overscroll-contain px-[24px] py-[22px]">
                    {!isItemReady && !itemQuery.isError && Array.from({length: 4}, (_, index) => (
                        <div key={index}>
                            <Skeleton className="h-[14px] w-[64px] rounded-[4px]"/>
                            <Skeleton className="mt-[9px] h-[44px] w-full rounded-[14px]"/>
                        </div>
                    ))}
                    {!isItemReady && itemQuery.isError && (
                        <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{name} 정보를 불러오지 못했어요.</p>
                    )}
                    {isItemReady && isFormFilled && visibleFields.map(field => {
                        if (field.type === 'pair') {
                            return <div key={field.fields.map(pairField => pairField.key).join()} className="grid grid-cols-2 gap-[12px]">{field.fields.map(renderField)}</div>;
                        }
                        if (field.type === 'custom') {
                            return <div key={field.key} className="min-w-0">{field.render(item, changeItem)}</div>;
                        }
                        if (field.type === 'info') {
                            return (
                                <div key={`info-${field.label ?? ''}`} className="min-w-0">
                                    {field.label && <h3 className={`mb-[6px] ${adminFieldLabelClassName}`}>{field.label}</h3>}
                                    <dl className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-[12px] gap-y-[8px] rounded-[14px] bg-[var(--prot-color-surface-canvas)] px-[16px] py-[14px] dark:bg-[var(--prot-dark-background-secondary)]">
                                        {field.rows.filter(row => !(row.isHidden?.(item) ?? false)).map(row => [
                                            <dt key={`${row.label}-label`} className={`font-normal ${labelClassName} ${tertiaryTextClassName}`}>{row.label}</dt>,
                                            <dd key={`${row.label}-value`} className={`min-w-0 font-semibold whitespace-pre-line wrap-anywhere ${labelClassName} ${primaryTextClassName}`}>{row.getValue(item)}</dd>,
                                        ])}
                                    </dl>
                                </div>
                            );
                        }
                        return renderField(field);
                    })}
                </div>

                <div className="flex h-[72.6px] flex-none items-center justify-between gap-[12px] border-t-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pr-[23.8px] pl-[24px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    <div className="flex gap-[8.98px]">
                        {isDestroyShown && (
                            <button type="button" onClick={destroy} disabled={isDestroying} className={adminDangerButtonClassName}>{config.destroy.label}</button>
                        )}
                        {isSecondaryActionShown && (
                            <button type="button" onClick={() => runAction(config.secondaryAction, config.secondaryAction.getLabel(item))} disabled={actionMutation.isPending} className={adminCancelButtonClassName}>{config.secondaryAction.getLabel(item)}</button>
                        )}
                    </div>
                    <div className="flex gap-[8.98px]">
                        <button type="button" onClick={onClose} className={adminCancelButtonClassName}>{isReadonly ? '닫기' : '취소'}</button>
                        {isActionShown && (
                            <button type="button" onClick={() => runAction(config.action, config.action.label)} disabled={actionMutation.isPending} className={adminSaveButtonClassName}>{config.action.label}</button>
                        )}
                        {!isReadonly && (
                            <button type="submit" disabled={!isItemReady || !isRequiredFilled || saveMutation.isPending} className={adminSaveButtonClassName}>{config.save?.label ?? '저장'}</button>
                        )}
                    </div>
                </div>
            </form>
        </SidePanel>
    );
}
