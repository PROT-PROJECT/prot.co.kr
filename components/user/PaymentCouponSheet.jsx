'use client';

import {useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import SheetHandle from "@/components/app/SheetHandle";
import ThemeImg from "@/components/ThemeImg";
import {disabledPrimaryButtonClassName, labelClassName, menuRowClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {formatCouponCondition, formatMonthDayOrFullDate, formatNumber, formatPtProductPrice} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const mutedTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const errorTextClassName = 'text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-feedback-error)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const cardClassName = 'flex w-full cursor-pointer items-start gap-[12px] rounded-[var(--prot-shared-cornerradius-16,16px)] border px-[14px] py-[12px] text-left disabled:cursor-default';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

const otherCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const rejectedCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const radioClassName = '-mt-px flex size-[22px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-22,22px)] border';

const selectedRadioClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const otherRadioClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]';

const paymentAmountRowClassName = `flex items-center justify-between gap-[12px] ${bodySmallClassName}`;

const isUsableCoupon = (coupon) => coupon.rejected_message === null;

export const getAppliedCouponId = (coupons, selectedCouponId) => {
    if (selectedCouponId === null) return null;

    if (coupons.some(coupon => coupon.id === selectedCouponId && isUsableCoupon(coupon))) return selectedCouponId;

    const recommendedCoupon = coupons.find(coupon => coupon.is_recommended === 1);

    return recommendedCoupon === undefined ? null : recommendedCoupon.id;
};

const getCouponRowLabel = (coupons, appliedCouponId) => {
    if (appliedCouponId === null) {
        const usableCount = coupons.filter(isUsableCoupon).length;

        return usableCount === 0 ? '사용할 수 있는 쿠폰이 없어요' : `사용할 수 있는 쿠폰 ${usableCount}장`;
    }

    const appliedCoupon = coupons.find(coupon => coupon.id === appliedCouponId);

    return appliedCoupon === undefined ? '적용한 쿠폰' : appliedCoupon.name;
};

export function PaymentCouponSummary({coupons, appliedCouponId, discountAmount, paymentAmount, onOpen, isDisabled}) {
    if (coupons.length === 0 && appliedCouponId === null) return <EmptyNotice className="mt-[12px]">사용할 수 있는 쿠폰이 없어요</EmptyNotice>;

    return (
        <div className="mt-[12px]">
            <button type="button" onClick={onOpen} disabled={isDisabled} aria-haspopup="dialog" className={`${menuRowClassName} gap-[12px] disabled:cursor-default`}>
                <span className={`flex-none font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>쿠폰</span>
                <span className={`flex min-w-0 items-center gap-[6px] ${bodySmallClassName}`}>
                    <span className={`min-w-0 truncate font-normal ${secondaryTextClassName}`}>{getCouponRowLabel(coupons, appliedCouponId)}</span>
                    {discountAmount > 0 && <span className={`flex-none font-bold whitespace-nowrap ${brandTextClassName}`}>{`-${formatNumber(discountAmount)}원`}</span>}
                    <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                </span>
            </button>
            <div className={`mt-[10px] ${paymentAmountRowClassName}`}>
                <span className={`font-bold ${primaryTextClassName}`}>결제 금액</span>
                <span className={`flex-none font-extrabold whitespace-nowrap ${brandTextClassName}`}>{formatPtProductPrice(paymentAmount)}</span>
            </div>
        </div>
    );
}

export default function PaymentCouponSheet({isOpen, onClose, coupons, appliedCouponId, productPriceLabel, onApply, isApplyPending}) {
    const titleId = useId();
    const [draftCouponId, setDraftCouponId] = useState(appliedCouponId);
    const [wasOpen, setWasOpen] = useState(isOpen);

    if (wasOpen !== isOpen) {
        setWasOpen(isOpen);
        if (isOpen) setDraftCouponId(coupons.some(coupon => coupon.id === appliedCouponId && isUsableCoupon(coupon)) ? appliedCouponId : null);
    }

    const draftCoupon = coupons.find(coupon => coupon.id === draftCouponId);
    const draftPaymentLabel = draftCoupon === undefined ? productPriceLabel : formatPtProductPrice(draftCoupon.payment_amount);

    const closeUnlessApplying = () => {
        if (!isApplyPending) onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeUnlessApplying}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex flex-col overflow-clip rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] pt-[43px] pb-[calc(22px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={closeUnlessApplying} className="top-[0.19px]"/>

            <div className="flex flex-none flex-col gap-[4px] px-[20px]">
                <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>쿠폰 선택</h2>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>결제 1건에 쿠폰 1장만 사용할 수 있어요</p>
            </div>

            <div role="radiogroup" aria-labelledby={titleId} className="mt-[16px] flex min-h-0 flex-1 flex-col gap-[8px] overflow-y-auto overscroll-contain px-[20px] pb-[2px] pointer-fine:scrollbar-hidden">
                <button type="button" role="radio" aria-checked={draftCouponId === null} disabled={isApplyPending} onClick={() => setDraftCouponId(null)} className={`${cardClassName} ${draftCouponId === null ? selectedCardClassName : otherCardClassName}`}>
                    <CouponRadio isSelected={draftCouponId === null}/>
                    <span className={`min-w-0 flex-1 font-bold ${bodySmallClassName} ${primaryTextClassName}`}>쿠폰 적용 안 함</span>
                </button>
                {coupons.map(coupon => (
                    <CouponOption key={coupon.id} coupon={coupon} isSelected={coupon.id === draftCouponId} isDisabled={isApplyPending} onSelect={() => setDraftCouponId(coupon.id)}/>
                ))}
            </div>

            <div className="flex-none px-[20px] pt-[16px]">
                <div className={paymentAmountRowClassName}>
                    <span className={`font-bold ${primaryTextClassName}`}>결제 금액</span>
                    <span className={`flex-none font-extrabold whitespace-nowrap ${brandTextClassName}`}>{draftPaymentLabel}</span>
                </div>
                <button
                    type="button"
                    onClick={() => onApply(draftCouponId)}
                    disabled={isApplyPending}
                    className={`mt-[12px] h-[52px] w-full ${labelClassName} ${isApplyPending ? disabledPrimaryButtonClassName : primaryButtonClassName}`}
                >
                    적용하기
                </button>
            </div>
        </BottomSheet>
    );
}

function CouponRadio({isSelected}) {
    return (
        <span className={`${radioClassName} ${isSelected ? selectedRadioClassName : otherRadioClassName}`}>
            {isSelected && <span className="size-[8px] rounded-[var(--prot-shared-cornerradius-8,8px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-text-secondary)]"/>}
        </span>
    );
}

function CouponOption({coupon, isSelected, isDisabled, onSelect}) {
    const isUsable = isUsableCoupon(coupon);
    const highlightTextClassName = isUsable ? primaryTextClassName : mutedTextClassName;

    return (
        <button type="button" role="radio" aria-checked={isSelected} disabled={isDisabled || !isUsable} onClick={onSelect} className={`${cardClassName} ${!isUsable ? rejectedCardClassName : isSelected ? selectedCardClassName : otherCardClassName}`}>
            <CouponRadio isSelected={isSelected}/>
            <span className={`flex min-w-0 flex-1 flex-col ${bodySmallClassName}`}>
                <span className={`font-bold wrap-anywhere ${highlightTextClassName}`}>{coupon.name}</span>
                <span className={`mt-[2px] font-normal wrap-anywhere ${captionClassName} ${secondaryTextClassName}`}>{formatCouponCondition(coupon)}</span>
                <span className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{`${formatMonthDayOrFullDate(coupon.valid_until)}까지`}</span>
                {!isUsable && <span className={`mt-[4px] font-semibold break-keep ${captionClassName} ${errorTextClassName}`}>{coupon.rejected_message}</span>}
            </span>
            <span className={`flex-none font-extrabold whitespace-nowrap ${bodySmallClassName} ${isUsable ? brandTextClassName : mutedTextClassName}`}>{`${formatNumber(coupon.discount_amount)}원 할인`}</span>
        </button>
    );
}
