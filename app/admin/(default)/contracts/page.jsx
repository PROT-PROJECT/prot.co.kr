'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {AdminCard, AdminInfoRow, AdminNote, MetaSlash, bodySmallClassName, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseSelectClassName} from "@/components/admin/AdminCaseParts";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {getSaveConfirm} from "@/components/admin/adminSubscription";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import axiosInstance from "@/lib/util/axiosInstance";
import {extractNumber, formatDate, formatNumber, limitString} from "@/lib/util/utils";

// 월 정가(공급가액). 파트너 이용약관(lib/policies/O01)의 금액
const LIST_PRICE = 159000;

const won = value => (value === null || value === undefined || value === '' ? '-' : `${formatNumber(value)}원`);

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

export default function Page() {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const [gymValue, setGymValue] = useState(null);
    const [centerId, setCenterId] = useState(null);
    const [draft, setDraft] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    const {data: centers = [], isError} = useQuery({
        queryKey: ['/api/admin/centers', 'all'],
        queryFn: () => fetchAllAdminPages('/api/admin/centers'),
    });

    const gyms = toGyms(centers);
    const gym = gyms.find(item => item.value === gymValue) ?? gyms[0];
    const center = gym?.centers.find(item => String(item.id) === centerId) ?? gym?.centers[0];
    const subscription = center?.subscription ?? null;
    const saved = {
        price: String(subscription?.scheduled_monthly_price ?? subscription?.monthly_price ?? ''),
        isExempt: subscription?.is_exempt === 1,
    };
    const form = draft ?? saved;
    const selected = form.isExempt ? 'free' : form.price === '' ? null : Number(form.price) < LIST_PRICE ? 'discount' : 'list';
    const canEditPrice = subscription !== null && subscription.is_billing_enabled !== 0;

    // 결제 없이 이용은 여기서 끄지 않는다. 금액만 저장하면 대표가 첫 결제를 마칠 때 꺼진다 (바로 끄면 결제할 때까지 센터를 못 쓴다)
    const isPriceChanged = !form.isExempt && form.price !== saved.price;
    const isExemptStarted = form.isExempt && !saved.isExempt;
    const isValidPrice = Number(form.price) >= 100 && Number(form.price) % 100 === 0;
    const isSavable = subscription !== null && (isExemptStarted || (isPriceChanged && isValidPrice));
    const exemptConfirm = isExemptStarted ? getSaveConfirm(center, {is_exempt: true, monthly_price: form.price}) : null;
    // 예약한 금액이 있을 때 지금 금액으로 되돌려 저장하면 서버는 예약을 취소한다
    const isScheduleCanceled = subscription !== null && subscription.scheduled_price_on !== null && form.price === String(subscription.monthly_price);
    const isCancelReserved = subscription?.status === 'CANCEL_RESERVED';
    const confirmText = isExemptStarted
        ? `이용 조건을 유료에서 무상으로 바꿔요. ${exemptConfirm?.description ?? ''}`
        : isScheduleCanceled
        ? `예약한 금액 변경(${won(saved.price)})을 취소하고 지금 공급가액 ${won(form.price)}을 유지해요.`
        : `계약 공급가액 ${won(saved.price)} → ${won(form.price)}. 저장하면 대표에게 문자로 안내돼요. ${isCancelReserved ? '해지 예정인 센터라 해지를 취소하지 않는 한 청구되지 않아요.' : '결제하고 있는 센터는 30일 뒤부터 처음 오는 결제일에 바뀐 금액으로 결제돼요.'}${saved.isExempt ? ' 결제 없이 이용은 대표가 첫 결제를 마치면 꺼져요.' : ''}`;

    const saveMutation = useMutation({
        // 누른 순간의 지점과 값으로 바로 보낸다 (붙잡아 뒀다가 다른 지점을 고른 뒤 나가지 않게)
        networkMode: 'always',
        mutationFn: ({id, body}) => axiosInstance.patch(`/api/admin/centers/${id}`, body),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['/api/admin/centers']});
            setDraft(null);
        },
        onSettled: () => setIsConfirming(false),
    });

    // 서버가 이름, 사업자 번호, 주소를 항상 요구해 그대로 다시 보낸다
    const save = () => saveMutation.mutate({id: center.id, body: {
        name: center.name,
        business_number: center.business_number,
        address: center.address,
        ...(isExemptStarted ? {is_exempt: 1} : {monthly_price: form.price}),
    }});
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

    return (
        <>
            <AdminPageHeader title="센터 계약" description="사업자와 지점을 확인한 뒤 계약 조건을 설정하세요."/>
            <div inert={saveMutation.isPending || isChecking} className="mt-[41px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="계약 조건" description={`월 정가는 지점당 ${won(LIST_PRICE)}이며 부가세는 별도예요.`} className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    {isError && <p role="alert" className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>지점 목록을 불러오지 못했어요.</p>}
                    <div className="mt-[32px] grid grid-cols-2 gap-[16px]">
                        <label className={`min-w-0 ${caseLabelClassName}`}>헬스장
                            <select value={gym?.value ?? ''} onChange={event => { setGymValue(event.target.value); setCenterId(null); setDraft(null); }} className={`mt-[8px] font-normal ${caseSelectClassName}`}>
                                {gyms.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
                            </select>
                        </label>
                        <label className={`min-w-0 ${caseLabelClassName}`}>계약 지점
                            <select value={center ? String(center.id) : ''} onChange={event => { setCenterId(event.target.value); setDraft(null); }} className={`mt-[8px] font-normal ${caseSelectClassName}`}>
                                {(gym?.centers ?? []).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                            </select>
                        </label>
                    </div>
                    <label htmlFor={`${fieldId}-list`} className={`mt-[17px] ${caseLabelClassName}`}>월 정가</label>
                    <input id={`${fieldId}-list`} readOnly value={won(LIST_PRICE)} className={`mt-[8px] ${caseInputClassName}`}/>
                    <label htmlFor={`${fieldId}-price`} className={`mt-[20px] ${caseLabelClassName}`}>계약 공급가액<span className="sr-only"> (원)</span></label>
                    <div className="relative mt-[8px]">
                        <input
                            id={`${fieldId}-price`}
                            inputMode="numeric"
                            autoComplete="off"
                            disabled={!canEditPrice}
                            value={form.price === '' ? '' : formatNumber(form.price)}
                            onChange={event => setDraft({price: limitString(extractNumber(event.target.value), 9), isExempt: false})}
                            className={caseInputClassName}
                        />
                        {/* 숫자 바로 뒤에 붙도록 같은 글자를 안 보이게 깔고 '원'만 보인다 */}
                        {form.price !== '' && (
                            <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-[15px] flex items-center ${bodySmallClassName} ${primaryTextClassName} ${canEditPrice ? '' : 'opacity-60'}`}>
                                <span className="invisible">{formatNumber(form.price)}</span>원
                            </span>
                        )}
                    </div>
                    {isPriceChanged && !isValidPrice && <p className={`mt-[6px] ${bodySmallClassName} text-[#c52f25] dark:text-[#ff8075]`}>100원 이상, 100원 단위로 입력해 주세요.</p>}
                    <div role="group" aria-label="요금 조건" className="mt-[37px] grid grid-cols-3 gap-[13px]">
                        <button type="button" aria-pressed={selected === 'list'} disabled={!canEditPrice} onClick={() => setDraft({price: String(LIST_PRICE), isExempt: false})} className={`${pillClassName} ${selected === 'list' ? selectedPillClassName : idlePillClassName}`}>정가</button>
                        {/* 할인 기간을 저장할 곳이 서버에 없다. 공급가액을 정가보다 낮게 넣으면 여기가 칠해진다 */}
                        <button type="button" aria-pressed={selected === 'discount'} disabled className={`${pillClassName} ${selected === 'discount' ? selectedPillClassName : idlePillClassName}`}>할인</button>
                        <button type="button" aria-pressed={selected === 'free'} disabled={subscription === null} onClick={() => setDraft({price: saved.price, isExempt: true})} className={`${pillClassName} ${selected === 'free' ? selectedPillClassName : idlePillClassName}`}>무상</button>
                    </div>
                    {saved.isExempt && !form.isExempt && <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>결제 없이 이용은 대표가 첫 결제를 마치면 자동으로 꺼져요.</p>}
                    <div className="mt-[43px] grid grid-cols-2 gap-[16px]">
                        {['할인 시작일', '종료일'].map(label => (
                            <label key={label} className={`min-w-0 ${caseLabelClassName}`}>{label}
                                <input disabled value="-" readOnly className={`mt-[8px] font-normal ${caseInputClassName}`}/>
                            </label>
                        ))}
                    </div>
                    <div className="mt-auto mb-[11px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" disabled={draft === null} onClick={() => setDraft(null)} className={caseCancelButtonClassName}>취소</button>
                        <button type="button" disabled={!isSavable || saveMutation.isPending || isChecking} onClick={openConfirm} className={casePrimaryButtonClassName}>변경 내역 확인</button>
                    </div>
                </AdminCard>

                <AdminCard title="다음 청구 내역" description={<>{center?.name ?? '-'}<MetaSlash/>결제일 {next.date ? formatDate(next.date, '.') : '-'}</>} className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    <div className="mt-[27px] [&>div]:min-h-[50px]">
                        <AdminInfoRow label="월 정가">{won(LIST_PRICE)}</AdminInfoRow>
                        <AdminInfoRow label="계약 공급가액">{won(next.supply)}</AdminInfoRow>
                        <AdminInfoRow label="부가세">{won(next.tax)}</AdminInfoRow>
                    </div>
                    <div className={`mt-[19px] flex items-center justify-between gap-[16px] border-t pt-[24px] ${borderColorClassName}`}>
                        <span className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>이번 달 실결제액</span>
                        <span className="text-[28px] leading-[36px] font-bold text-[#c52f25] dark:text-[#ff8075]">{subscription?.is_exempt === 1 || next.date ? won(next.total) : '-'}</span>
                    </div>
                    <AdminNote className="mt-[46px] min-h-[83px]">
                        {isCancelReserved ? '해지 예정이라 해지를 취소하지 않는 한 청구되지 않아요. ' : subscription?.scheduled_price_on ? `${formatDate(subscription.scheduled_price_on, '.')} 결제부터 월 ${won(subscription.scheduled_charge_amount)}이 청구돼요. ` : ''}
                        금액을 바꾸면 지점 대표에게 문자로 안내돼요.
                    </AdminNote>
                    <h3 className={`mt-[49px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-bold ${primaryTextClassName}`}>개인정보 처리위탁 부속합의서</h3>
                    <p className={`mt-[15px] ${bodySmallClassName} ${secondaryTextClassName}`}>-<MetaSlash/>- 체결</p>
                    <div className="mt-[49px] grid grid-cols-2 gap-[13px]">
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>서명본 보기</button>
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>다운로드</button>
                    </div>
                </AdminCard>
            </div>

            <ConfirmModal
                isOpen={isConfirming}
                onClose={() => setIsConfirming(false)}
                title={exemptConfirm?.title ?? `${center?.name} 센터의 계약 조건을 바꿀까요?`}
                description={confirmText}
                confirmLabel="저장"
                onConfirm={save}
                isConfirmDisabled={saveMutation.isPending || !isSavable}
                cancelLabel="닫기"
                onCancel={() => setIsConfirming(false)}
                isDestructive={exemptConfirm?.isDestructive ?? false}
            />
        </>
    );
}
