'use client';

import {useRouter} from "next/navigation";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import contractsApi from "@/lib/api/contractsApi";
import {useEffect, useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import ContactInput from "@/components/ContactInput";
import CenterModal from "@/components/app/CenterModal";
import {OwnerFormCancelButton, OwnerFormModalHeader, OwnerFormSectionTitle, formFieldLabelClassName} from "@/components/owner/OwnerFormModalParts";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {bodySmallClassName, captionClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import useOwnerMembershipProductsQuery, {ownerMembershipProductsQueryKey} from "@/hooks/useOwnerMembershipProductsQuery";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import useOwnerCentersQuery from "@/hooks/useOwnerCentersQuery";
import {CenterTrainerStatus} from "@/enums/statuses";
import {FormatPaymentMethod, PaymentMethod} from "@/enums/types";
import {PAYMENT_INSTALLMENT_MONTHS} from "@/lib/util/constants";
import {extractNumber, formatWon, isDateText, isRejectedWith} from "@/lib/util/utils";
import {PT_ENTRY_NOTICE} from "@/lib/util/ptPeriod";

export const userFormModes = {
    add: 'add',
    edit: 'edit',
};

const texts = {
    [userFormModes.add]: {title: '회원 정보 추가', submitLabel: '회원 추가'},
    [userFormModes.edit]: {title: '회원 정보 수정', submitLabel: '변경사항 저장'},
};

const emptyValues = {
    name: '', contact: '', email: '', joinYear: '', joinMonth: '', joinDay: '',
    membershipProductId: '', ptProductId: '', trainerId: '', method: '', installmentMonths: '0',
};

// 연락처 최소 자리 수 (서버 규칙 10 ~ 11자리)
const contactMinLength = 10;

// PROT / Input (Kind=Input 5, Input 7, Secondary). 다크 시안은 테두리가 border/control 이다
const inputBoxClassName = 'rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]';
const inputTextClassName = `min-w-0 bg-transparent font-normal outline-none ${bodySmallClassName} ${primaryTextClassName}`;
const textInputClassName = `mt-[6px] h-[35.08px] w-full px-[12px] ${inputBoxClassName} ${inputTextClassName} placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;
const dateInputClassName = `h-[44px] min-w-0 flex-1 px-[8px] text-center ${inputBoxClassName} ${inputTextClassName} placeholder:text-[color:var(--prot-color-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-primary)]`;

// PROT / Badge (Kind=Badge 5, Badge 6) 고르는 칸. 다크 시안은 테두리가 border/default 다
// Figma 수정본은 고른 값과 화살표를 칸 가운데에 모아 그린다 (사이 Badge 5 12px, Badge 6 9px. 12-10 대조)
const selectClassName = `mt-[6px] flex w-full items-center rounded-[10px] text-left border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] font-normal ${captionClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 담당 트레이너 고르는 목록: 활동중 소속 트레이너 첫 100명 (PT 상품 모달은 휴직도 받아 쿼리 키가 다르다)
const trainerListParams = {status: CenterTrainerStatus.ACTIVE, per_page: 100};

// 지금 PT 이용권의 담당 트레이너(trainers id) 글자. 추가 모달과 PT 이용권이 없는 회원은 빈 값이다
const getCurrentTrainerId = centerUser => (centerUser && centerUser.pt_ticket !== null ? String(centerUser.pt_ticket.trainer_id) : '');

// 수정은 고른 회원(회원 표 행 CenterUser) 값으로 시작한다. 가입일 'YYYY-MM-DD' 는 연, 월, 일 칸으로 나누고, 담당 트레이너는 지금 PT 이용권의 트레이너다
const getFormValues = centerUser => {
    if (!centerUser) return emptyValues;

    const [joinYear, joinMonth, joinDay] = centerUser.joined_on.split('-');
    return {...emptyValues, name: centerUser.name, contact: centerUser.contact, email: centerUser.email ?? '', joinYear, joinMonth, joinDay, trainerId: getCurrentTrainerId(centerUser)};
};

// 고른 상품. 고르지 않았거나 목록을 받기 전이면 undefined
const findProduct = (products, productId) => products.find(product => String(product.id) === productId);

// 고른 회원권, PT 상품 가운데 가격이 있는 상품이 있는지 (0원 무료 체험만 고르면 결제를 남기지 않는다, 정해야할것 11-P)
const hasPaidProduct = selectedProducts => selectedProducts.some(product => product !== undefined && product.price > 0);

// 활동중이고 탈퇴하지 않은 소속 트레이너 {value(trainers id 글자), label}. PT 상품을 등록할 수 있는 트레이너다
const getActiveTrainerOptions = centerTrainers => centerTrainers
    .filter(centerTrainer => centerTrainer.trainer.deleted_at === null)
    .map(centerTrainer => ({value: String(centerTrainer.trainer_id), label: centerTrainer.trainer.name}));

// 담당 트레이너 고르는 목록. 지금 PT 이용권 트레이너가 활동중 목록에 없으면(휴직, 퇴사) 지금 값을 보이게 앞에 더한다
const getTrainerOptions = (activeTrainerOptions, centerUser) => {
    const currentTrainerId = getCurrentTrainerId(centerUser);
    if (currentTrainerId === '' || activeTrainerOptions.some(option => option.value === currentTrainerId)) return activeTrainerOptions;

    return [{value: currentTrainerId, label: centerUser.pt_ticket.trainer.name}, ...activeTrainerOptions];
};

const paymentMethodOptions = Object.values(PaymentMethod).map(method => ({value: method, label: FormatPaymentMethod[method]}));
const installmentOptions = PAYMENT_INSTALLMENT_MONTHS.map(months => ({value: String(months), label: months === 0 ? '일시불' : `${months}개월`}));

// 가입일 세 칸을 'YYYY-MM-DD' 로 합친다. 세 칸이 다 비었으면 null
const toJoinedOn = (joinYear, joinMonth, joinDay) => {
    if (joinYear === '' && joinMonth === '' && joinDay === '') return null;

    return `${joinYear}-${joinMonth.padStart(2, '0')}-${joinDay.padStart(2, '0')}`;
};

// consentedCenterId: 동의를 확인한 통합 이용 지점 (통합 회원권이 아니면 null). 서버가 상품의 지금 이용 지점과 대조한다
const toCenterUserParams = (values, initialTrainerId, isPaid, consentedCenterId) => {
    const isTrainerSent = values.trainerId !== '' && (values.ptProductId !== '' || values.trainerId !== initialTrainerId);

    return {
        name: values.name.trim(),
        contact: values.contact,
        email: values.email.trim() === '' ? null : values.email.trim(),
        joined_on: toJoinedOn(values.joinYear, values.joinMonth, values.joinDay),
        membership_product_id: values.membershipProductId === '' ? null : Number(values.membershipProductId),
        pt_product_id: values.ptProductId === '' ? null : Number(values.ptProductId),
        trainer_id: isTrainerSent ? Number(values.trainerId) : null,
        method: isPaid ? values.method : null,
        installment_months: isPaid && values.method === PaymentMethod.CARD ? Number(values.installmentMonths) : 0,
        ...(consentedCenterId !== null && {partner_consent: true, partner_center_id: consentedCenterId}),
    };
};

// 수정 모달 회원권 칸의 지금 값 (회원 표 행의 회원권, PT 이용권 이름)
const getRegistrationLabels = centerUser => ({
    membership: centerUser?.membership ? centerUser.membership.name : undefined,
    ptTicket: centerUser?.pt_ticket ? centerUser.pt_ticket.name : undefined,
});

// id: 목록 id, label: 칸 이름, shownLabel: 칸에 보이는 고른 값 (없으면 화살표만 가운데에 둔다)
// value: 고른 값, options: 목록 [{value, label}], emptyOptionLabel: 맨 위 빈 값('') 항목 글자 (null 이면 두지 않는다), onChange(value): 고를 때
// isDisabled: 누를 수 없음, className: 칸 높이, 여백, 값과 화살표 사이 (Badge 5, Badge 6 이 다르다)
function SelectField({id, label, shownLabel, value, options, emptyOptionLabel, onChange, isDisabled = false, className}) {
    return (
        <div className={`min-w-0 flex-1 ${selectGroupClassName}`}>
            <label htmlFor={id} className={formFieldLabelClassName}>{label}</label>
            {/* 칸 모양은 Figma 그대로 두고, 누르면 고르는 목록(OwnerSelect)을 펼친다 */}
            <OwnerSelect id={id} label={label} value={value} options={options} emptyOptionLabel={emptyOptionLabel} onChange={onChange} isDisabled={isDisabled} className={`${selectClassName} ${className}`}>
                {/* Figma 칸은 값과 꺽쇠를 한 묶음으로 가운데 두어 꺽쇠 자리가 값 길이마다 달라져서, 값은 왼쪽에서 시작하고 꺽쇠는 오른쪽 끝에 둔다 (사용자 지시 12-10) */}
                {shownLabel !== undefined && <span className="min-w-0 truncate">{shownLabel}</span>}
                <ThemeImg className={`ml-auto size-[18px] flex-none ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
            </OwnerSelect>
        </div>
    );
}

const DUPLICATE_CONTACT_MESSAGE = '이미 등록된 연락처입니다.';

export default function UserFormModal({mode, isOpen, onClose, centerUser}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const [name, contact, joinYear, joinMonth, joinDay] = useWatch({control, name: ['name', 'contact', 'joinYear', 'joinMonth', 'joinDay']});
    const joinedOn = toJoinedOn(joinYear, joinMonth, joinDay);
    const isEdit = mode === userFormModes.edit;
    const router = useRouter();
    const [membershipProductId, ptProductId, trainerId, method, installmentMonths] = useWatch({control, name: ['membershipProductId', 'ptProductId', 'trainerId', 'method', 'installmentMonths']});
    const isContactLocked = isEdit && centerUser !== null && centerUser.user_id !== null;
    const registrationLabels = getRegistrationLabels(centerUser);
    const initialTrainerId = getCurrentTrainerId(centerUser);

    // 고르는 목록은 모달이 열려 있을 때 받는다. 회원권, PT 상품은 설정 헬스장 상품 카드와 같은 쿼리다
    const membershipProductsQuery = useOwnerMembershipProductsQuery({enabled: isOpen});
    const ptProductsQuery = useOwnerPtProductsQuery({enabled: isOpen});
    const trainersQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'options', trainerListParams],
        queryFn: () => ownerCenterTrainersApi.index(trainerListParams).then(response => response.data.data),
        enabled: isOpen,
    });
    const membershipProducts = membershipProductsQuery.isSuccess ? membershipProductsQuery.data : [];
    const ptProducts = ptProductsQuery.isSuccess ? ptProductsQuery.data : [];
    const activeTrainerOptions = getActiveTrainerOptions(trainersQuery.isSuccess ? trainersQuery.data : []);
    const trainerOptions = getTrainerOptions(activeTrainerOptions, centerUser);
    const selectedMembershipProduct = findProduct(membershipProducts, membershipProductId);
    const selectedPtProduct = findProduct(ptProducts, ptProductId);
    // 통합 회원권을 고르면 다른 지점에 회원 정보를 넘기는 동의를 확인해야 저장한다. 동의는 확인한 그 상품과 이용 지점에만 남는다
    const partnerCenterId = selectedMembershipProduct?.partner_center_id ?? null;
    const needsPartnerConsent = partnerCenterId !== null;
    const centersQuery = useOwnerCentersQuery({enabled: isOpen && needsPartnerConsent});
    const partnerName = centersQuery.data?.find(item => item.id === partnerCenterId)?.name ?? '다른 지점';
    const consentKey = `${membershipProductId}:${partnerCenterId}`;
    const [consentedKey, setConsentedKey] = useState('');
    const isPartnerConsented = consentedKey === consentKey;
    const isPaid = hasPaidProduct([selectedMembershipProduct, selectedPtProduct]);

    const membershipOptions = membershipProducts.map(product => ({value: String(product.id), label: `${product.name} / ${formatWon(product.price)}`}));
    // 담당 트레이너가 활동중인 상품만 보이고, 담당 트레이너를 골랐으면 그 트레이너 상품만 보인다
    const ptOptions = ptProducts
        .filter(product => activeTrainerOptions.some(option => option.value === String(product.trainer_id)))
        .filter(product => trainerId === '' || String(product.trainer_id) === trainerId)
        .map(product => ({value: String(product.id), label: `${product.name} (${product.trainer.name}) / ${formatWon(product.price)}`}));
    const selectedTrainerOption = trainerOptions.find(option => option.value === trainerId);
    const selectedInstallmentOption = installmentOptions.find(option => option.value === installmentMonths);

    const saveMutation = useMutation({
        mutationFn: values => {
            const params = toCenterUserParams(values, initialTrainerId, isPaid, partnerCenterId);
            // 상품이 든 저장은 보낼 때마다 이용권과 결제가 새로 생겨 [다시 저장하기]를 두지 않는다
            const config = {skipAlertMessages: [DUPLICATE_CONTACT_MESSAGE], noResend: params.membership_product_id !== null || params.pt_product_id !== null};
            return isEdit ? ownerCenterUsersApi.update(centerUser.id, params, config) : ownerCenterUsersApi.store(params, config);
        },
        onSuccess: async (response, values) => {
            await Promise.all([
                invalidateOwnerCenterUsers(queryClient),
                queryClient.invalidateQueries({queryKey: ['owner', 'center-trainers']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
            ]);
            onClose();
            // 서명해야 쓰는 상품을 넣었으면 서명 요청을 안내한다. 확인에 실패하면 안내 없이 넘어간다
            const settings = await Promise.all([['MEMBERSHIP', values.membershipProductId], ['PT', values.ptProductId]]
                .filter(([, productId]) => productId !== '')
                .map(([type, productId]) => contractsApi.productShow(type, productId).then(result => result.data.data.current).catch(() => null)));
            if (settings.some(setting => setting?.is_used && setting.is_required)) {
                showAlert({title: '계약서 서명이 필요해요', description: '회원 상세의 계약서에서 서명을 받아 주세요.\n서명하기 전에는 이용할 수 없어요.'});
            }
        },
        // 화면을 연 사이 상품의 이용 지점이 바뀌어 거절될 수 있어 상품을 다시 받아 지금 지점으로 동의를 다시 받는다
        onError: async (error, values) => {
            queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});
            if (!isRejectedWith(error, DUPLICATE_CONTACT_MESSAGE)) return;
            const isShow = await showConfirm({title: '이미 등록된 연락처입니다', description: '기존 회원 정보를 확인하거나 연락처를 수정해 주세요.', confirmLabel: '회원 정보 확인', cancelLabel: '다시 입력'});
            if (!isShow) return;
            onClose();
            router.push(`/owner/users?word=${encodeURIComponent(values.name.trim())}`);
        },
    });
    const isSubmitDisabled = name.trim() === '' || contact.length < contactMinLength || (joinedOn !== null && !isDateText(joinedOn)) || (isPaid && method === '') || (needsPartnerConsent && !isPartnerConsented) || saveMutation.isPending;

    // 가격이 있는 상품을 모두 풀면 결제 방식, 할부 칸이 사라지므로 처음 값으로 되돌린다
    const resetPaymentIfFree = selectedProducts => {
        if (hasPaidProduct(selectedProducts)) return;
        setValue('method', '');
        setValue('installmentMonths', '0');
    };
    const changeMembershipProduct = productId => {
        setValue('membershipProductId', productId);
        resetPaymentIfFree([findProduct(membershipProducts, productId), selectedPtProduct]);
    };
    // PT 종류를 고르면 담당 트레이너를 그 상품 트레이너로 채운다
    const changePtProduct = productId => {
        const product = findProduct(ptProducts, productId);
        setValue('ptProductId', productId);
        if (product !== undefined) setValue('trainerId', String(product.trainer_id));
        resetPaymentIfFree([selectedMembershipProduct, product]);
    };
    // 고른 PT 종류가 다른 트레이너 상품이면 비운다 (서버는 상품의 담당 트레이너와 다른 트레이너를 거절한다)
    const changeTrainer = nextTrainerId => {
        setValue('trainerId', nextTrainerId);
        if (selectedPtProduct === undefined || String(selectedPtProduct.trainer_id) === nextTrainerId) return;
        setValue('ptProductId', '');
        resetPaymentIfFree([selectedMembershipProduct, undefined]);
    };
    // 할부는 카드만 고를 수 있다
    const changeMethod = nextMethod => {
        setValue('method', nextMethod);
        if (nextMethod !== PaymentMethod.CARD) setValue('installmentMonths', '0');
    };

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };
    // 가입일 칸은 숫자만 남긴다 (PC 에서는 inputMode 가 숫자 자판을 띄우지 않는다)
    const keepNumbers = fieldName => event => setValue(fieldName, extractNumber(event.target.value));
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;

    // 열 때마다 입력칸을 처음 값으로 되돌린다 (추가는 빈 칸, 수정은 고른 회원 값)
    useEffect(() => {
        if (!isOpen) return;
        reset(getFormValues(centerUser));
        setConsentedKey('');
    }, [isOpen, centerUser, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[451.05px] rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-surface-default)] shadow-[0px_24px_60px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <OwnerFormModalHeader titleId={titleId} title={title} onClose={closeModal}/>

            {/* Figma 는 이 칸을 높이 390px 의 안쪽 스크롤로 그렸고 내용 아래 23.41px 가 빈다 */}
            <div className="flex flex-col gap-[19px] pt-[18.35px] pr-[20.32px] pb-[23.41px] pl-[19.78px]">
                <section className="flex flex-col gap-[12px]">
                    <OwnerFormSectionTitle className="gap-[6px]">기본 정보</OwnerFormSectionTitle>
                    <div className="flex flex-col gap-[12px]">
                        <div className="grid grid-cols-2 gap-[11.69px]">
                            <div className="min-w-0">
                                <label htmlFor={`${fieldId}-name`} className={formFieldLabelClassName}>이름</label>
                                <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder={mode === userFormModes.add ? '박서연' : undefined} {...register('name')} className={textInputClassName}/>
                            </div>
                            <div className="min-w-0">
                                <label htmlFor={`${fieldId}-contact`} className={formFieldLabelClassName}>연락처</label>
                                {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다. 앱과 이어진 회원은 바꿀 수 없다 */}
                                <ContactInput
                                    readOnly={isContactLocked}
                                    control={control}
                                    name="contact"
                                    id={`${fieldId}-contact`}
                                    placeholder={mode === userFormModes.add ? '010-5566-3344' : undefined}
                                    labelClassName="block"
                                    className={textInputClassName}
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor={`${fieldId}-email`} className={formFieldLabelClassName}>이메일</label>
                            <div className={`mt-[6px] flex h-[35.08px] items-center gap-[8px] px-[12px] ${inputBoxClassName}`}>
                                <ThemeImg className="size-[15.03px] flex-none" src="/images/owner-common/icon_mail.svg" darkSrc="/images/owner-common/icon_mail_dark.svg" width={15} height={15} alt=""/>
                                <input id={`${fieldId}-email`} type="email" autoComplete="off" {...register('email')} className={`h-full flex-1 ${inputTextClassName}`}/>
                            </div>
                        </div>
                        <div role="group" aria-labelledby={`${fieldId}-join`}>
                            <span id={`${fieldId}-join`} className={formFieldLabelClassName}>가입일</span>
                            <div className="mt-[6px] flex gap-[6px]">
                                <input type="text" inputMode="numeric" maxLength={4} aria-label="가입 연도" placeholder="연도" {...register('joinYear', {onChange: keepNumbers('joinYear')})} className={dateInputClassName}/>
                                <input type="text" inputMode="numeric" maxLength={2} aria-label="가입 월" placeholder="월" {...register('joinMonth', {onChange: keepNumbers('joinMonth')})} className={dateInputClassName}/>
                                <input type="text" inputMode="numeric" maxLength={2} aria-label="가입 일" placeholder="일" {...register('joinDay', {onChange: keepNumbers('joinDay')})} className={dateInputClassName}/>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="flex flex-col gap-[12px]">
                    <OwnerFormSectionTitle className="gap-[6px]">회원권</OwnerFormSectionTitle>
                    {/* Figma 담당 트레이너 칸(Badge 6)만 1.08px 높아서 다른 두 칸이 그 줄 가운데에 온다. 고른 값이 길면 칸 양옆 테두리 1px 안쪽 8px(Badge 5), 9px(Badge 6)까지 늘고 말줄임한다 */}
                    {/* 수정 모달은 고르지 않으면 지금 회원권, PT 이용권 이름이 보이고 목록 맨 위가 '현재 회원권 유지' 다 */}
                    <div className="flex items-center gap-[12px]">
                        <SelectField
                            id={`${fieldId}-membership`}
                            label="회원권 종류"
                            shownLabel={selectedMembershipProduct !== undefined ? selectedMembershipProduct.name : registrationLabels.membership}
                            value={membershipProductId}
                            options={membershipOptions}
                            emptyOptionLabel={registrationLabels.membership !== undefined ? '현재 회원권 유지' : '선택 안 함'}
                            onChange={changeMembershipProduct}
                            className="h-[34px] gap-[12px] px-[8px]"
                        />
                        <SelectField
                            id={`${fieldId}-pt`}
                            label="PT 종류"
                            shownLabel={selectedPtProduct !== undefined ? selectedPtProduct.name : registrationLabels.ptTicket}
                            value={ptProductId}
                            options={ptOptions}
                            emptyOptionLabel={registrationLabels.ptTicket !== undefined ? '현재 PT 이용권 유지' : '선택 안 함'}
                            onChange={changePtProduct}
                            className="h-[34px] gap-[12px] px-[8px]"
                        />
                        <SelectField
                            id={`${fieldId}-trainer`}
                            label="담당 트레이너"
                            shownLabel={selectedTrainerOption !== undefined ? selectedTrainerOption.label : undefined}
                            value={trainerId}
                            options={trainerOptions}
                            emptyOptionLabel="선택 안 함"
                            onChange={changeTrainer}
                            className="h-[35.08px] gap-[9px] px-[9px]"
                        />
                    </div>
                    {selectedPtProduct !== undefined && <p className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>{PT_ENTRY_NOTICE}</p>}
                    {needsPartnerConsent && (
                        <label className={`flex items-start gap-[8px] ${captionClassName} ${primaryTextClassName}`}>
                            <input type="checkbox" checked={isPartnerConsented} onChange={event => setConsentedKey(event.target.checked ? consentKey : '')} className="mt-[2px]"/>
                            <span className="break-keep">{partnerName}에서도 이용하는 통합 회원권이에요. 회원에게 {partnerName}에 이름, 연락처를 제공하는 동의를 받았어요.</span>
                        </label>
                    )}
                    {isPaid && (
                        <div className="flex flex-col gap-[8px]">
                            <div className="flex items-center gap-[12px]">
                                <SelectField
                                    id={`${fieldId}-method`}
                                    label="결제 방식"
                                    shownLabel={method !== '' ? FormatPaymentMethod[method] : undefined}
                                    value={method}
                                    options={paymentMethodOptions}
                                    emptyOptionLabel="선택"
                                    onChange={changeMethod}
                                    className="h-[34px] gap-[12px] px-[8px]"
                                />
                                <SelectField
                                    id={`${fieldId}-installment`}
                                    label="할부"
                                    shownLabel={selectedInstallmentOption.label}
                                    value={installmentMonths}
                                    options={installmentOptions}
                                    emptyOptionLabel={null}
                                    onChange={nextMonths => setValue('installmentMonths', nextMonths)}
                                    isDisabled={method !== PaymentMethod.CARD}
                                    className="h-[34px] gap-[12px] px-[8px]"
                                />
                                <div className="min-w-0 flex-1"/>
                            </div>
                            <p className={`${captionClassName} ${secondaryTextClassName}`}>저장하면 선택한 상품이 등록되고 결제 내역에 기록돼요.</p>
                        </div>
                    )}
                </section>
            </div>

            <div className="flex h-[60.62px] items-start justify-end border-t-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pt-[13.27px] pr-[17.13px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                <div className="flex items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <OwnerFormCancelButton onClick={closeModal}/>
                    <button type="button" onClick={handleSubmit(values => saveMutation.mutate(values))} disabled={isSubmitDisabled} className={`flex h-[36px] flex-none cursor-pointer disabled:cursor-default disabled:opacity-40 items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[10px] bg-[var(--prot-color-brand-primary)] pr-[var(--prot-shared-paddingright-12,12px)] pl-[14px] font-bold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
                        {submitLabel}
                        {!isEdit && <Img className="size-[16px] flex-none" src="/images/owner-users/icon_add.svg" width={16} height={16} alt=""/>}
                    </button>
                </div>
            </div>
        </CenterModal>
    );
}
