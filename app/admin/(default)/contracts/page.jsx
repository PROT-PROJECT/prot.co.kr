'use client';

import Link from "next/link";
import {Suspense, useId, useState} from "react";
import {useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {AdminCard, AdminInfoRow, AdminNote, MetaSlash, bodySmallClassName, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseSelectClassName} from "@/components/admin/AdminCaseParts";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {getSaveConfirm, isPaying} from "@/components/admin/adminSubscription";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import axiosInstance from "@/lib/util/axiosInstance";
import {contractPhaseLabels, getContractPhase, getPhaseStatusText, getPhaseText} from "@/components/owner/ownerContract";
import {showConfirm} from "@/lib/util/dialog";
import {extractNumber, formatDate, formatNumber, limitString} from "@/lib/util/utils";

// 월 정가(공급가액). 파트너 이용약관(lib/policies/O01)의 금액
const LIST_PRICE = 159000;

const won = value => (value === null || value === undefined || value === '' ? '-' : `${formatNumber(value)}원`);

const isValidAmount = value => Number(value) >= 100 && Number(value) % 100 === 0;

// 새 계약 조건 입력의 처음 값
const NEW_TERMS = {startedOn: '', freeMonths: '1', discountMonths: '3', discountPrice: ''};

const toTerms = contract => ({
    startedOn: contract.usage_started_on,
    freeMonths: String(contract.free_months),
    discountMonths: String(contract.discount_months),
    discountPrice: String(contract.discount_supply_amount ?? ''),
});

// 다음 결제에 청구될 금액. 결제가 없는 상태는 금액을 만들지 않는다
const getNextCharge = subscription => {
    const empty = {supply: null, tax: null, total: null, date: null};

    if (!subscription) return empty;
    if (subscription.is_exempt === 1) return {...empty, total: 0};
    if (subscription.monthly_price === null || ['ENDED', 'CANCEL_RESERVED'].includes(subscription.status)) return empty;

    const isScheduled = subscription.scheduled_price_on !== null && subscription.next_charge_on !== null && subscription.next_charge_on >= subscription.scheduled_price_on;
    const supply = isScheduled ? subscription.scheduled_monthly_price : subscription.monthly_price;
    const total = isScheduled ? subscription.scheduled_charge_amount : subscription.charge_amount;

    return {supply, tax: total - supply, total, date: subscription.next_charge_on};
};

// 헬스장 = 사업자 번호가 같은 지점 묶음. 서버에 상호(브랜드) 이름이 없어 첫 지점 이름으로 부른다
const toGyms = centers => {
    const groups = new Map();

    centers.forEach(center => {
        const key = center.business_number ?? `center-${center.id}`;
        groups.set(key, [...groups.get(key) ?? [], center]);
    });

    return [...groups].map(([value, list]) => ({value, label: list.length > 1 ? `${list[0].name} 외 ${list.length - 1}곳` : list[0].name, centers: list}));
};

const pillClassName = `h-[40px] rounded-[12px] border font-bold enabled:cursor-pointer disabled:cursor-default ${bodySmallClassName}`;
const selectedPillClassName = 'border-transparent bg-[var(--prot-color-surface-brand-subtle)] text-[#c52f25] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[#ff8075]';
const idlePillClassName = `${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

// 주소의 ?center= 로 지점을 골라 연다 (대시보드). useSearchParams 라 Suspense 로 감싼다
export default function Page() {
    return <Suspense><ContractPage/></Suspense>;
}

function ContractPage() {
    const fieldId = useId();
    const linkedCenterId = useSearchParams().get('center');
    const queryClient = useQueryClient();
    const [gymValue, setGymValue] = useState(null);
    const [centerId, setCenterId] = useState(null);
    const [draft, setDraft] = useState(null);
    // 지점별 계약 조건(할인) 입력. 저장한 조건이 없고 할인을 누르지 않았으면 null
    const [terms, setTerms] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    const {data: centers = [], isError} = useQuery({
        queryKey: ['/api/admin/centers', 'all'],
        queryFn: () => fetchAllAdminPages('/api/admin/centers'),
    });

    const gyms = toGyms(centers);
    const wantedCenterId = centerId ?? linkedCenterId;
    const gym = gyms.find(item => item.value === gymValue) ?? gyms.find(item => item.centers.some(branch => String(branch.id) === wantedCenterId)) ?? gyms[0];
    const center = gym?.centers.find(item => String(item.id) === wantedCenterId) ?? gym?.centers[0];
    const subscription = center?.subscription ?? null;
    // 계약 조건을 모르는 예전 서버에서는 조건이 없는 것으로 둔다
    const {data: contract = null, isPending: isContractPending} = useQuery({
        queryKey: ['/api/admin/centers', center?.id, 'contract'],
        queryFn: () => axiosInstance.get(`/api/admin/centers/${center.id}/contract`, {skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        enabled: center !== undefined,
        retry: false,
        // 다른 지점의 조건을 잠깐이라도 보이면 그 지점 것으로 알고 취소, 저장하게 된다
        placeholderData: undefined,
    });
    const isContractLoading = center !== undefined && isContractPending;
    // 처리위탁 합의. 전자서명이 생기기 전까지는 여기서 표시해야 새 지점이 회원을 등록할 수 있다. 모르는 예전 서버에서는 '-' 로 둔다
    const agreementKey = ['/api/admin/centers', center?.id, 'processing-agreement'];
    const {data: agreement = null, error: agreementError, refetch: refetchAgreement} = useQuery({
        queryKey: agreementKey,
        queryFn: () => axiosInstance.get(`/api/admin/centers/${center.id}/processing-agreement`, {skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        enabled: center !== undefined,
        retry: false,
        placeholderData: undefined,
    });
    const isAgreementWaiting = agreement?.processing_agreement_required && !agreement.processing_agreed_at;
    // 모르는 예전 서버(404)는 안내하지 않는다
    const isAgreementUnknown = Boolean(agreementError) && agreementError.response?.status !== 404;
    const {data: waitingCenters = []} = useQuery({
        queryKey: ['/api/admin/processing-agreements'],
        queryFn: () => axiosInstance.get('/api/admin/processing-agreements', {skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        retry: false,
    });
    const agreementMutation = useMutation({
        mutationFn: ({id, agreed}) => axiosInstance.put(`/api/admin/centers/${id}/processing-agreement`, {agreed}),
        onSuccess: (response, {id}) => {
            // 다시 불러오지 못해도 저장한 상태가 남게 응답을 먼저 넣는다
            queryClient.setQueryData(['/api/admin/centers', id, 'processing-agreement'], response.data.data);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['/api/admin/centers']}),
                queryClient.invalidateQueries({queryKey: ['/api/admin/processing-agreements']}),
            ]);
        },
    });
    const changeAgreement = async (agreed) => {
        const id = center.id;
        const isConfirmed = await showConfirm({
            title: agreed ? `${center.name} 센터를 합의 완료로 표시할까요?` : `${center.name} 센터의 합의 표시를 취소할까요?`,
            description: agreed
                ? `처리위탁 합의를 받은 지점만 표시해 주세요.${agreement.processing_agreement_required ? ' 표시하면 바로 회원을 등록할 수 있어요.' : ''}`
                : agreement.processing_agreement_required ? '취소하면 이 지점은 새 회원을 등록할 수 없어요.' : null,
            confirmLabel: agreed ? '합의 완료' : '표시 취소',
            isDestructive: !agreed,
        });

        if (isConfirmed) agreementMutation.mutate({id, agreed});
    };
    const savedTerms = contract === null ? null : toTerms(contract);
    const termsForm = terms ?? savedTerms;
    const isContractMode = termsForm !== null;
    const regularPrice = contract?.regular_supply_amount ?? LIST_PRICE;
    const isTermsChanged = terms !== null && JSON.stringify(terms) !== JSON.stringify(savedTerms);
    const isValidTerms = isContractMode && termsForm.startedOn !== '' && termsForm.freeMonths !== '' && Number(termsForm.freeMonths) <= 12
        && termsForm.discountMonths !== '' && Number(termsForm.discountMonths) <= 60
        && (Number(termsForm.discountMonths) === 0 || isValidAmount(termsForm.discountPrice));
    // 저장하지 않은 입력의 날짜는 서버가 계산하기 전이라 보여주지 않는다
    const discountPhase = isTermsChanged ? null : contract?.phases.find(phase => phase.type === 'discount') ?? null;
    const currentPhase = contract === null ? null : getContractPhase(contract);
    const shownPhase = currentPhase ?? contract?.phases[0] ?? null;
    const updateTerms = values => setTerms({...termsForm, ...values});
    const resetForm = () => { setDraft(null); setTerms(null); };
    const saved = {
        price: String(subscription?.scheduled_monthly_price ?? subscription?.monthly_price ?? ''),
        isExempt: subscription?.is_exempt === 1,
    };
    const form = draft ?? saved;
    const selected = isContractMode ? 'discount' : form.isExempt ? 'free' : form.price === '' ? null : Number(form.price) < LIST_PRICE ? 'discount' : 'list';
    const canEditPrice = subscription !== null && subscription.is_billing_enabled !== 0 && !isContractLoading;

    // 결제 없이 이용은 여기서 끄지 않는다. 금액만 저장하면 대표가 첫 결제를 마칠 때 꺼진다 (바로 끄면 결제할 때까지 센터를 못 쓴다)
    const isPriceChanged = !form.isExempt && form.price !== saved.price;
    const isExemptStarted = form.isExempt && !saved.isExempt;
    const isValidPrice = isValidAmount(form.price);
    const isSavable = subscription !== null && !isContractLoading && (isContractMode ? isTermsChanged && isValidTerms : isExemptStarted || (isPriceChanged && isValidPrice));
    const exemptConfirm = isExemptStarted ? getSaveConfirm(center, {is_exempt: true, monthly_price: form.price}) : null;
    // 계약 조건을 처음 등록하면 결제 없이 이용이 켜져 등록된 카드가 삭제된다
    const contractConfirm = isContractMode && contract === null && subscription !== null ? getSaveConfirm(center, {is_exempt: true}) : null;
    // 예약한 금액이 있을 때 지금 금액으로 되돌려 저장하면 서버는 예약을 취소한다
    const isScheduleCanceled = subscription !== null && subscription.scheduled_price_on !== null && form.price === String(subscription.monthly_price);
    const isCancelReserved = subscription?.status === 'CANCEL_RESERVED';
    const confirmText = isContractMode
        ? `무상 ${termsForm.freeMonths}개월${Number(termsForm.discountMonths) === 0 ? '' : `, 다음 ${termsForm.discountMonths}개월 월 ${won(termsForm.discountPrice)}`}, 그 뒤 월 ${won(regularPrice)}(부가세 별도). 지점 대표에게 문자로 안내되고, 대표가 동의하기 전에는 청구하지 않아요.${contract === null ? ' 결제 없이 이용으로 바뀌어요.' : ' 대표의 동의를 다시 받아요.'}${contractConfirm ? ` ${contractConfirm.description}` : ''}`
        : isExemptStarted
        ? `이용 조건을 유료에서 무상으로 바꿔요. ${exemptConfirm?.description ?? ''}`
        : isScheduleCanceled
        ? `예약한 금액 변경(${won(saved.price)})을 취소하고 지금 공급가액 ${won(form.price)}을 유지해요.`
        : `계약 공급가액 ${won(saved.price)} → ${won(form.price)}. 저장하면 대표에게 문자로 안내돼요. ${isCancelReserved ? '해지 예정인 센터라 해지를 취소하지 않는 한 청구되지 않아요.' : '결제하고 있는 센터는 30일 뒤부터 처음 오는 결제일에 바뀐 금액으로 결제돼요.'}${saved.isExempt ? ' 결제 없이 이용은 대표가 첫 결제를 마치면 꺼져요.' : ''}`;

    const saveMutation = useMutation({
        // 누른 순간의 지점과 값으로 바로 보낸다 (붙잡아 뒀다가 다른 지점을 고른 뒤 나가지 않게)
        networkMode: 'always',
        mutationFn: ({method, url, body}) => axiosInstance[method](url, body),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['/api/admin/centers']});
            resetForm();
        },
        onSettled: () => setIsConfirming(false),
    });

    // 서버가 이름, 사업자 번호, 주소를 항상 요구해 그대로 다시 보낸다
    const save = () => saveMutation.mutate(isContractMode
        ? {method: 'put', url: `/api/admin/centers/${center.id}/contract`, body: {
            usage_started_on: termsForm.startedOn,
            free_months: Number(termsForm.freeMonths),
            discount_months: Number(termsForm.discountMonths),
            discount_supply_amount: Number(termsForm.discountMonths) === 0 ? null : Number(termsForm.discountPrice),
            regular_supply_amount: regularPrice,
        }}
        : {method: 'patch', url: `/api/admin/centers/${center.id}`, body: {
            name: center.name,
            business_number: center.business_number,
            address: center.address,
            ...(isExemptStarted ? {is_exempt: 1} : {monthly_price: form.price}),
        }});
    const cancelContract = async () => {
        const isConfirmed = await showConfirm({
            title: `${center.name} 센터의 계약 조건을 취소할까요?`,
            description: `결제 없이 이용은 그대로예요. ${Number(subscription?.monthly_price) === regularPrice ? '월 정가가 저장돼 있어, 대표가 카드를 등록하고 첫 결제를 하면 요금을 받기 시작해요.' : '요금을 받으려면 취소한 뒤 정가로 저장해 주세요.'}`,
            confirmLabel: '조건 취소',
            isDestructive: true,
        });

        if (isConfirmed) saveMutation.mutate({method: 'delete', url: `/api/admin/centers/${center.id}/contract`});
    };
    // 화면을 열어 둔 사이 대표가 고친 이름, 주소나 바뀐 결제 상태를 옛 값으로 덮지 않게 새로 받아 확인 문구와 보낼 값에 쓴다
    const openConfirm = async () => {
        setIsChecking(true);
        const fresh = await axiosInstance.get(`/api/admin/centers/${center.id}`).then(response => response.data.data, () => null);
        setIsChecking(false);
        if (fresh === null) return;
        queryClient.setQueryData(['/api/admin/centers', 'all'], list => list?.map(item => (item.id === fresh.id ? fresh : item)));
        // 사업자 번호가 바뀌어 묶음이 달라져도 고른 지점이 남게 한다
        setGymValue(fresh.business_number ?? `center-${fresh.id}`);
        setCenterId(String(fresh.id));
        setIsConfirming(true);
    };

    const next = getNextCharge(subscription);
    const shownPrice = isContractMode ? termsForm.discountPrice : form.price;

    return (
        <>
            <AdminPageHeader title="센터 계약" description="사업자와 지점을 확인한 뒤 계약 조건을 설정하세요."/>
            <Link href="/admin/contracts/templates" className={`mt-[12px] inline-block underline underline-offset-2 ${bodySmallClassName} ${primaryTextClassName}`}>회원 계약서 표준 양식 관리</Link>
            <div inert={saveMutation.isPending || isChecking} className="mt-[41px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="계약 조건" description={`월 정가는 지점당 ${won(LIST_PRICE)}이며 부가세는 별도예요.`} className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    {isError && <p role="alert" className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>지점 목록을 불러오지 못했어요.</p>}
                    <div className="mt-[32px] grid grid-cols-2 gap-[16px]">
                        <label className={`min-w-0 ${caseLabelClassName}`}>헬스장
                            <select value={gym?.value ?? ''} onChange={event => { setGymValue(event.target.value); setCenterId(null); resetForm(); }} className={`mt-[8px] font-normal ${caseSelectClassName}`}>
                                {gyms.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
                            </select>
                        </label>
                        <label className={`min-w-0 ${caseLabelClassName}`}>계약 지점
                            <select value={center ? String(center.id) : ''} onChange={event => { setCenterId(event.target.value); resetForm(); }} className={`mt-[8px] font-normal ${caseSelectClassName}`}>
                                {(gym?.centers ?? []).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                            </select>
                        </label>
                    </div>
                    <label htmlFor={`${fieldId}-list`} className={`mt-[17px] ${caseLabelClassName}`}>월 정가</label>
                    <input id={`${fieldId}-list`} readOnly value={won(regularPrice)} className={`mt-[8px] ${caseInputClassName}`}/>
                    <label htmlFor={`${fieldId}-price`} className={`mt-[20px] ${caseLabelClassName}`}>{isContractMode ? '할인 공급가액' : '계약 공급가액'}<span className="sr-only"> (원)</span></label>
                    <div className="relative mt-[8px]">
                        <input
                            id={`${fieldId}-price`}
                            inputMode="numeric"
                            autoComplete="off"
                            disabled={!isContractMode && !canEditPrice}
                            value={shownPrice === '' ? '' : formatNumber(shownPrice)}
                            onChange={event => {
                                const price = limitString(extractNumber(event.target.value), 9);
                                if (isContractMode) updateTerms({discountPrice: price});
                                else setDraft({price, isExempt: false});
                            }}
                            className={caseInputClassName}
                        />
                        {/* 숫자 바로 뒤에 붙도록 같은 글자를 안 보이게 깔고 '원'만 보인다 */}
                        {shownPrice !== '' && (
                            <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-[15px] flex items-center ${bodySmallClassName} ${primaryTextClassName} ${isContractMode || canEditPrice ? '' : 'opacity-60'}`}>
                                <span className="invisible">{formatNumber(shownPrice)}</span>원
                            </span>
                        )}
                    </div>
                    {(isContractMode ? shownPrice !== '' && !isValidAmount(shownPrice) : isPriceChanged && !isValidPrice) && <p className={`mt-[6px] ${bodySmallClassName} text-[#c52f25] dark:text-[#ff8075]`}>100원 이상, 100원 단위로 입력해 주세요.</p>}
                    <div role="group" aria-label="요금 조건" className="mt-[37px] grid grid-cols-3 gap-[13px]">
                        <button type="button" aria-pressed={selected === 'list'} disabled={!canEditPrice || contract !== null} onClick={() => { setTerms(null); setDraft({price: String(LIST_PRICE), isExempt: false}); }} className={`${pillClassName} ${selected === 'list' ? selectedPillClassName : idlePillClassName}`}>정가</button>
                        {/* 결제하고 있는 센터에는 계약 조건을 등록하지 않는다 */}
                        <button type="button" aria-pressed={selected === 'discount'} disabled={isContractLoading || subscription === null || (contract === null && isPaying(subscription))} onClick={() => { setDraft(null); setTerms(savedTerms ?? NEW_TERMS); }} className={`${pillClassName} ${selected === 'discount' ? selectedPillClassName : idlePillClassName}`}>할인</button>
                        <button type="button" aria-pressed={selected === 'free'} disabled={isContractLoading || subscription === null || contract !== null} onClick={() => { setTerms(null); setDraft({price: saved.price, isExempt: true}); }} className={`${pillClassName} ${selected === 'free' ? selectedPillClassName : idlePillClassName}`}>무상</button>
                    </div>
                    {!isContractMode && saved.isExempt && !form.isExempt && <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>결제 없이 이용은 대표가 첫 결제를 마치면 자동으로 꺼져요.</p>}
                    {isContractMode && (
                        <div className="mt-[17px] grid grid-cols-[2fr_1fr_1fr] gap-[16px]">
                            <label className={`min-w-0 ${caseLabelClassName}`}>이용 시작일
                                <input type="date" value={termsForm.startedOn} onChange={event => updateTerms({startedOn: event.target.value})} className={`mt-[8px] font-normal ${caseInputClassName}`}/>
                            </label>
                            {[['freeMonths', '무상 개월'], ['discountMonths', '할인 개월']].map(([name, label]) => (
                                <label key={name} className={`min-w-0 ${caseLabelClassName}`}>{label}
                                    <input inputMode="numeric" autoComplete="off" value={termsForm[name]} onChange={event => updateTerms({[name]: limitString(extractNumber(event.target.value), 2)})} className={`mt-[8px] font-normal ${caseInputClassName}`}/>
                                </label>
                            ))}
                        </div>
                    )}
                    <div className={`grid grid-cols-2 gap-[16px] ${isContractMode ? 'mt-[17px]' : 'mt-[43px]'}`}>
                        {[['할인 시작일', discountPhase?.started_on], ['종료일', discountPhase?.ended_on]].map(([label, date]) => (
                            <label key={label} className={`min-w-0 ${caseLabelClassName}`}>{label}
                                <input disabled value={date ? formatDate(date, '.') : '-'} readOnly className={`mt-[8px] font-normal ${caseInputClassName}`}/>
                            </label>
                        ))}
                    </div>
                    {isTermsChanged && <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>저장하면 이용 시작일을 기준으로 날짜를 계산해요.</p>}
                    <div className="mt-auto mb-[11px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" disabled={draft === null && terms === null} onClick={resetForm} className={caseCancelButtonClassName}>취소</button>
                        <button type="button" disabled={!isSavable || saveMutation.isPending || isChecking} onClick={openConfirm} className={casePrimaryButtonClassName}>변경 내역 확인</button>
                    </div>
                </AdminCard>

                <AdminCard title="다음 청구 내역" description={<>{center?.name ?? '-'}<MetaSlash/>{contract === null ? `결제일 ${next.date ? formatDate(next.date, '.') : '-'}` : contract.next_charge ? `청구 예정일 ${formatDate(contract.next_charge.on, '.')}` : '지점 대표 동의 대기'}</>} className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    <div className="mt-[27px] [&>div]:min-h-[50px]">
                        <AdminInfoRow label="월 정가">{won(regularPrice)}</AdminInfoRow>
                        <AdminInfoRow label="계약 공급가액">{won(contract === null ? next.supply : shownPhase.supply_amount)}</AdminInfoRow>
                        <AdminInfoRow label="부가세">{won(contract === null ? next.tax : shownPhase.tax_amount)}</AdminInfoRow>
                    </div>
                    <div className={`mt-[19px] flex items-center justify-between gap-[16px] border-t pt-[24px] ${borderColorClassName}`}>
                        {/* 계약 조건이 있는 센터는 아직 청구하지 않아 '실결제액'이라고 하지 않는다 */}
                        <span className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{contract === null ? '이번 달 실결제액' : `이번 달 계약 금액 · ${getPhaseStatusText(currentPhase)}`}</span>
                        <span className="text-[28px] leading-[36px] font-bold text-[#c52f25] dark:text-[#ff8075]">{contract === null ? (subscription?.is_exempt === 1 || next.date ? won(next.total) : '-') : currentPhase === null ? '-' : won(currentPhase.amount)}</span>
                    </div>
                    <AdminNote className="mt-[46px] min-h-[83px]">
                        {contract === null ? (
                            <>
                                {isCancelReserved ? '해지 예정이라 해지를 취소하지 않는 한 청구되지 않아요. ' : subscription?.scheduled_price_on ? `${formatDate(subscription.scheduled_price_on, '.')} 결제부터 월 ${won(subscription.scheduled_charge_amount)}이 청구돼요. ` : ''}
                                금액을 바꾸면 지점 대표에게 문자로 안내돼요.
                            </>
                        ) : (
                            <>
                                {contract.phases.map(phase => <span key={phase.type} className="block">{contractPhaseLabels[phase.type]} {getPhaseText(phase)}</span>)}
                                <span className="mt-[8px] block">{contract.agreed_at ? `${formatDate(contract.agreed_at, '.')} 지점 대표 동의` : '지점 대표가 동의하기 전에는 청구하지 않아요.'} 자동 청구는 아직 연결되지 않았어요.</span>
                                <button type="button" onClick={cancelContract} disabled={saveMutation.isPending} className="mt-[8px] cursor-pointer underline underline-offset-2 disabled:cursor-default">계약 조건 취소</button>
                            </>
                        )}
                    </AdminNote>
                    <h3 className={`mt-[49px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-bold ${primaryTextClassName}`}>개인정보 처리위탁 부속합의서</h3>
                    <p className={`mt-[15px] ${bodySmallClassName} ${secondaryTextClassName}`}>{center?.name ?? '-'}<MetaSlash/>{agreement?.processing_agreed_at ? formatDate(agreement.processing_agreed_at, '.') : '-'} 체결</p>
                    {isAgreementWaiting && <p className={`mt-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>합의 전이라 이 지점은 회원을 등록할 수 없어요.</p>}
                    {agreement !== null && (
                        <button type="button" onClick={() => changeAgreement(!agreement.processing_agreed_at)} disabled={agreementMutation.isPending} className={`mt-[12px] ${caseCancelButtonClassName} h-[40px]!`}>
                            {agreement.processing_agreed_at ? '합의 표시 취소' : '합의 완료로 표시'}
                        </button>
                    )}
                    {isAgreementUnknown && (
                        <p role="alert" className={`mt-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                            합의 상태를 불러오지 못했어요. <button type="button" onClick={() => refetchAgreement()} className="cursor-pointer underline underline-offset-2">다시 불러오기</button>
                        </p>
                    )}
                    {waitingCenters.length > 0 && (
                        <p className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                            합의 대기 {waitingCenters.length}곳
                            {waitingCenters.map(waiting => (
                                <button key={waiting.id} type="button" onClick={() => { setGymValue(null); setCenterId(String(waiting.id)); resetForm(); }} className="ml-[10px] cursor-pointer underline underline-offset-2">{waiting.name}</button>
                            ))}
                        </p>
                    )}
                    <div className="mt-[49px] grid grid-cols-2 gap-[13px]">
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>서명본 보기</button>
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>다운로드</button>
                    </div>
                </AdminCard>
            </div>

            <ConfirmModal
                isOpen={isConfirming}
                onClose={() => setIsConfirming(false)}
                title={exemptConfirm?.title ?? `${center?.name} 센터의 계약 조건을 ${isContractMode && contract === null ? '등록할까요' : '바꿀까요'}?`}
                description={confirmText}
                confirmLabel="저장"
                onConfirm={save}
                isConfirmDisabled={saveMutation.isPending || !isSavable}
                cancelLabel="닫기"
                onCancel={() => setIsConfirming(false)}
                isDestructive={(exemptConfirm ?? contractConfirm)?.isDestructive ?? false}
            />
        </>
    );
}
