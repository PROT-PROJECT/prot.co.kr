'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import {getFormValues, getRangeError, toCouponParams} from "@/components/owner/CouponFormModal";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import ownerCouponsApi from "@/lib/api/owner/ownerCouponsApi";
import {showConfirm} from "@/lib/util/dialog";
import {showToast} from "@/lib/util/toast";
import {extractNumber, formatNumber, limitString} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandBadgeClassName,
    brandTextClassName,
    captionClassName,
    cardClassName,
    errorTextClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalSaveButtonClassName,
    modalUnitClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
} from "@/components/owner/ownerClassNames";

// 포인트/쿠폰 운영 설정 탭 (Figma 2017:36017). 출석 포인트 지급과 교환 쿠폰 하나를 한 화면에서 고치고 [설정 저장] 으로 함께 저장한다
// 쿠폰이 여러 개면 회원앱에 보이는 가장 최근 쿠폰을 고친다. 나머지는 '교환 쿠폰 관리' 탭에서 고친다

// 서버에 출석 1회 적립 포인트 칸(check_in_point)이 없으면 지금 고정값을 보여 주고 고칠 수 없게 둔다
const fixedCheckInPoint = 100;
const maxCheckInPoint = 10000;
// 회원 앱 미리보기의 예시 보유 포인트
const previewBalance = 1100;

const couponFields = [
    {key: 'requiredPoint', label: '교환 포인트', unit: 'P', min: 1, max: 1000000},
    {key: 'discountAmount', label: '할인 금액', unit: '원', min: 1, max: 10000000},
    {key: 'minPaymentAmount', label: '최소 결제 금액', unit: '원 이상', min: 0, max: 10000000},
    {key: 'validDays', label: '유효 기간', unit: '일', prefix: '발급 후', min: 1, max: 365},
];

const couponsQueryParams = {per_page: 50};

const headingRowClassName = 'flex items-start justify-between gap-[12px]';

export default function CouponOperationBoard({className = ''}) {
    const centerQuery = useOwnerCenterQuery();
    const couponsQuery = useQuery({
        queryKey: ['owner', 'coupons', 'operation'],
        queryFn: () => ownerCouponsApi.index(couponsQueryParams).then(response => response.data),
    });

    if (centerQuery.data === undefined || couponsQuery.data === undefined) {
        // 받지 못하면 안내는 axiosInstance 가 띄운다
        if (centerQuery.isError || couponsQuery.isError) return null;

        return (
            <div aria-busy="true" className={`grid grid-cols-2 gap-[20px] ${className}`}>
                <Skeleton className="h-[520px] rounded-[18px]"/>
                <Skeleton className="h-[520px] rounded-[18px]"/>
            </div>
        );
    }

    const coupons = couponsQuery.data.data;
    const coupon = coupons.find(item => item.is_visible === 1) ?? coupons[0] ?? null;

    return (
        <OperationForm
            key={`${centerQuery.data.id}-${coupon?.id ?? 'new'}`}
            center={centerQuery.data}
            coupon={coupon}
            couponCount={couponsQuery.data.meta.total}
            className={className}
        />
    );
}

function OperationForm({center, coupon, couponCount, className}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const hasCheckInPoint = center.check_in_point !== undefined;
    const savedCoupon = getFormValues(coupon);
    const saved = {
        isPointEnabled: center.is_point_enabled === 1,
        checkInPoint: String(center.check_in_point ?? fixedCheckInPoint),
    };
    // 고친 칸만 담는다. 비우면 저장된 값으로 돌아간다
    const [pointDraft, setPointDraft] = useState({});
    const [couponDraft, setCouponDraft] = useState({});
    const point = {...saved, ...pointDraft};
    const couponValues = {...savedCoupon, ...couponDraft};

    const isPointChanged = point.isPointEnabled !== saved.isPointEnabled || point.checkInPoint !== saved.checkInPoint;
    const isCouponChanged = Object.entries(couponDraft).some(([key, value]) => value !== savedCoupon[key]);
    const checkInError = point.checkInPoint === '' ? '적립 포인트를 입력해주세요' : getRangeError(point.checkInPoint, 0, maxCheckInPoint, value => `${formatNumber(value)}P`);
    const couponErrors = Object.fromEntries(couponFields.map(field => [field.key, getRangeError(couponValues[field.key], field.min, field.max, value => `${formatNumber(value)}${field.unit === '원 이상' ? '원' : field.unit}`)]));
    const isCouponComplete = couponValues.name.trim() !== ''
        && ['requiredPoint', 'discountAmount', 'validDays'].every(key => couponValues[key] !== '')
        && Object.values(couponErrors).every(error => error === null);

    const saveMutation = useMutation({
        mutationFn: async () => {
            if (isPointChanged) {
                await ownerCentersApi.updatePoint({is_point_enabled: point.isPointEnabled ? 1 : 0, ...(hasCheckInPoint && {check_in_point: Number(point.checkInPoint)})});
            }
            if (isCouponChanged) {
                const params = toCouponParams({
                    ...couponValues,
                    name: couponValues.name.trim(),
                    requiredPoint: Number(couponValues.requiredPoint),
                    discountAmount: Number(couponValues.discountAmount),
                    minPaymentAmount: Number(couponValues.minPaymentAmount || 0),
                    validDays: Number(couponValues.validDays),
                    monthlyLimit: couponValues.monthlyLimit === '' ? null : Number(couponValues.monthlyLimit),
                });
                await (coupon === null ? ownerCouponsApi.store(params) : ownerCouponsApi.update(coupon.id, params));
            }
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
                queryClient.invalidateQueries({queryKey: ['owner', 'coupons']}),
            ]);
            setPointDraft({});
            setCouponDraft({});
            showToast('설정을 저장했습니다.');
        },
        // 한쪽만 저장된 채 실패할 수 있어 다시 받는다
        onError: () => {
            queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            queryClient.invalidateQueries({queryKey: ['owner', 'coupons']});
        },
    });

    const isDirty = isPointChanged || isCouponChanged;
    const canSave = isDirty
        && !saveMutation.isPending
        && (!isPointChanged || checkInError === null)
        && (!isCouponChanged || isCouponComplete);
    // 회원앱 결제를 받지 않는 헬스장은 켤 수 없다 (설정 포인트 제공 카드와 같은 규칙)
    const canToggle = saved.isPointEnabled || center.can_enable_point === 1;

    const save = async () => {
        if (saved.isPointEnabled && !point.isPointEnabled) {
            const isConfirmed = await showConfirm({
                title: '포인트 제공을 끌까요?',
                description: '회원이 적립한 포인트를 사용할 수 없게 돼요. 체크인 포인트 적립도 멈추고, 이미 발급된 쿠폰은 유효기간까지 사용할 수 있어요.',
                confirmLabel: '끄기',
                isDestructive: true,
            });
            if (!isConfirmed) return;
        }
        saveMutation.mutate();
    };

    const setNumber = (setDraft, key, max) => event => setDraft(draft => ({...draft, [key]: limitString(extractNumber(event.target.value), String(max).length)}));

    const isExchangeable = point.isPointEnabled && coupon !== null && coupon.is_visible === 1;
    const previewPoint = point.isPointEnabled ? Number(point.checkInPoint || 0) : 0;

    return (
        <div className={className}>
            <div className="grid grid-cols-2 items-stretch gap-[20px]">
                <section aria-labelledby={`${fieldId}-point`} className={`p-[24px] ${cardClassName}`}>
                    <h2 id={`${fieldId}-point`} className={settingsCardTitleClassName}>출석 포인트</h2>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>회원이 출석할 때 지급할 포인트를 설정합니다.</p>

                    <div className="mt-[24px] flex items-center justify-between gap-[12px]">
                        <span id={`${fieldId}-enabled`} className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>출석 포인트 지급</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={point.isPointEnabled}
                            aria-labelledby={`${fieldId}-enabled`}
                            disabled={!canToggle}
                            onClick={() => setPointDraft(draft => ({...draft, isPointEnabled: !point.isPointEnabled}))}
                            className="flex-none cursor-pointer rounded-full disabled:cursor-default disabled:opacity-50"
                        >
                            <SwitchTrack isOn={point.isPointEnabled} size="small"/>
                        </button>
                    </div>
                    {!canToggle && (
                        <p className={`mt-[8px] font-semibold break-keep ${captionClassName} ${brandTextClassName}`}>회원앱 결제를 받는 헬스장만 포인트를 제공할 수 있어요. 센터 관리에서 토스페이먼츠 연동 키를 먼저 등록해주세요.</p>
                    )}

                    <label htmlFor={`${fieldId}-check-in`} className={`mt-[20px] ${modalFieldLabelClassName}`}>출석 1회 적립</label>
                    <div className="relative">
                        <input
                            id={`${fieldId}-check-in`}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            disabled={!hasCheckInPoint}
                            aria-invalid={checkInError !== null}
                            value={point.checkInPoint}
                            onChange={setNumber(setPointDraft, 'checkInPoint', maxCheckInPoint)}
                            className={`pr-[39px] pl-[12px] disabled:opacity-60 ${checkInError === null ? modalInputClassName : modalInvalidInputClassName}`}
                        />
                        <span className={`right-[12px] ${modalUnitClassName}`}>P</span>
                    </div>
                    <FieldError error={checkInError}/>

                    <div className={`mt-[20px] border-t pt-[20px] ${borderColorClassName}`}>
                        <h3 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>회원 앱 미리보기</h3>
                        <div className="mt-[12px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] p-[16px] dark:bg-[var(--prot-dark-background-secondary)]">
                            <p className={`${captionClassName} ${secondaryTextClassName}`}>오늘 출석으로</p>
                            <p className={`mt-[6px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{`${formatNumber(previewPoint)}P를 받았어요`}</p>
                            <p className={`mt-[14px] flex justify-between gap-[12px] border-t pt-[14px] ${borderColorClassName} ${bodySmallClassName}`}>
                                <span className={secondaryTextClassName}>적립 후 보유 포인트</span>
                                <span className={`font-bold ${primaryTextClassName}`}>{`${formatNumber(previewBalance + previewPoint)}P`}</span>
                            </p>
                        </div>
                        <p className={`mt-[14px] break-keep ${captionClassName} ${secondaryTextClassName}`}>칭호를 얻기 위한 출석 경험치는 포인트와 별도로 쌓입니다.</p>
                    </div>
                </section>

                <section aria-labelledby={`${fieldId}-coupon`} className={`p-[24px] ${cardClassName}`}>
                    <div className={headingRowClassName}>
                        <h2 id={`${fieldId}-coupon`} className={settingsCardTitleClassName}>교환 쿠폰</h2>
                        {isExchangeable && <span className={brandBadgeClassName}>교환 가능</span>}
                    </div>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>회원이 포인트를 모아 교환할 수 있는 혜택입니다.</p>

                    <label htmlFor={`${fieldId}-name`} className={`mt-[24px] ${modalFieldLabelClassName}`}>쿠폰 이름</label>
                    <input
                        id={`${fieldId}-name`}
                        type="text"
                        autoComplete="off"
                        maxLength={50}
                        placeholder="예) 이용권 1,000원 할인"
                        value={couponValues.name}
                        onChange={event => setCouponDraft(draft => ({...draft, name: event.target.value}))}
                        className={`px-[12px] ${modalInputClassName}`}
                    />

                    <div className="mt-[14px] grid grid-cols-2 gap-[12px]">
                        {couponFields.map(field => (
                            <div key={field.key} className="min-w-0">
                                <label htmlFor={`${fieldId}-${field.key}`} className={modalFieldLabelClassName}>{field.label}</label>
                                <div className="relative">
                                    {field.prefix && <span className={`left-[12px] ${modalUnitClassName}`}>{field.prefix}</span>}
                                    <input
                                        id={`${fieldId}-${field.key}`}
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="off"
                                        aria-invalid={couponErrors[field.key] !== null}
                                        value={couponValues[field.key]}
                                        onChange={setNumber(setCouponDraft, field.key, field.max)}
                                        className={`pr-[52px] ${field.prefix ? 'pl-[60px]' : 'pl-[12px]'} ${couponErrors[field.key] === null ? modalInputClassName : modalInvalidInputClassName}`}
                                    />
                                    <span className={`right-[12px] ${modalUnitClassName}`}>{field.unit}</span>
                                </div>
                                <FieldError error={couponErrors[field.key]}/>
                            </div>
                        ))}
                    </div>

                    {isCouponComplete && (
                        <div className={`mt-[20px] border-t pt-[20px] ${borderColorClassName}`}>
                            <h3 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>회원 안내</h3>
                            <p className={`mt-[10px] break-keep ${captionClassName} ${secondaryTextClassName}`}>
                                {coupon?.target_label && <>{`적용 대상: ${coupon.target_label}`}<br/></>}
                                {Number(couponValues.minPaymentAmount) > Number(couponValues.discountAmount) ? `이용권을 ${formatNumber(Number(couponValues.minPaymentAmount))}원 이상 결제하면 ` : `이용권을 ${formatNumber(Number(couponValues.discountAmount))}원 넘게 결제하면 `}
                                {`${formatNumber(Number(couponValues.discountAmount))}원을 할인받을 수 있어요.`}
                                <br/>
                                {`교환한 쿠폰은 발급일로부터 ${couponValues.validDays}일 동안 사용할 수 있어요.`}
                            </p>
                        </div>
                    )}
                    {couponCount > 1 && (
                        <p className={`mt-[14px] break-keep ${captionClassName} ${secondaryTextClassName}`}>{`교환 쿠폰이 ${couponCount}개예요. 다른 쿠폰은 '교환 쿠폰 관리' 탭에서 고칠 수 있어요.`}</p>
                    )}
                </section>
            </div>

            <div className="mt-[20px] flex justify-end gap-[8px]">
                <button type="button" disabled={!isDirty || saveMutation.isPending} onClick={() => { setPointDraft({}); setCouponDraft({}); }} className={`min-w-[130px] ${settingsCardButtonClassName}`}>취소</button>
                <button type="button" disabled={!canSave} onClick={save} className={`min-w-[167px] ${modalSaveButtonClassName}`}>설정 저장</button>
            </div>
        </div>
    );
}

function FieldError({error}) {
    if (error === null) return null;

    return <p className={`mt-[4px] font-semibold ${captionClassName} ${errorTextClassName}`}>{error}</p>;
}
