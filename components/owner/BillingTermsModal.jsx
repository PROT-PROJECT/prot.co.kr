'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import AuthCheckBox from "@/components/owner/AuthCheckBox";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";
import {OWNER_TERMS_PATH, PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {addDays, addMonths, formatDate, formatMonthDayOrFullDate, formatNumber, getYearMonth} from "@/lib/util/utils";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

const termClassName = `font-bold ${bodySmallClassName} ${secondaryTextClassName}`;

const detailClassName = `mt-[2px] font-normal break-keep wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`;

const getNextBillingDate = (today, billingDay) => {
    const nextMonth = addMonths(getYearMonth(today), 1);
    const lastDayOfNextMonth = Number(addDays(`${addMonths(nextMonth, 1)}-01`, -1).slice(8));

    return `${nextMonth}-${String(Math.min(billingDay, lastDayOfNextMonth)).padStart(2, '0')}`;
};

// subscription: 이용요금이 등록됐고 동의가 필요한(new_billing_day 가 있는) 구독
// isPayNow: 등록한 카드로 바로 결제하는지. 아니면 카드 등록창을 연다, onSubmit: 동의한 조건 {agreed_amount, agreed_billing_day} 를 받는다, isSubmitting: 등록창을 여는 중이거나 열려 있는지
export default function BillingTermsModal({isOpen, onClose, subscription, isPayNow, onSubmit, isSubmitting}) {
    const titleId = useId();
    const [isAgreed, setIsAgreed] = useState(false);
    const {charge_amount: chargeAmount, new_billing_day: billingDay} = subscription;
    const cardActionLabel = subscription.card_number === null ? '카드 등록' : '카드 변경';
    const chargeText = `${formatNumber(chargeAmount)}원`;

    const today = formatDate(new Date());
    const nextBillingDate = getNextBillingDate(today, billingDay);
    const todayText = formatMonthDayOrFullDate(today);
    const nextBillingText = formatMonthDayOrFullDate(nextBillingDate);
    const periodText = `${todayText}부터 ${formatMonthDayOrFullDate(addDays(nextBillingDate, -1))}까지`;

    // 열 때마다 동의를 새로 받는다. 열어둔 사이 다시 받은 금액이나 결제일이 바뀌었으면 바뀐 조건에 다시 동의받는다
    useEffect(() => {
        if (isOpen) setIsAgreed(false);
    }, [isOpen, chargeAmount, billingDay]);

    const terms = [
        {
            label: '계약 당사자',
            detail: <>서비스를 제공하는 사업자 프로티, 서비스를 신청하는 센터 <OwnerCurrentCenterName/></>,
        },
        {
            label: '서비스',
            detail: '해당 센터의 PROT 운영 서비스 월 이용료',
        },
        {
            label: '매월 청구 금액',
            detail: <>공급가액 {formatNumber(subscription.monthly_price)}원 + 부가가치세 {formatNumber(subscription.tax_amount)}원 = <strong className="font-bold">총 {chargeText}</strong></>,
        },
        {
            label: '최초 결제',
            detail: `${isPayNow ? '등록한 카드로' : '카드를 등록하시면 그 카드로'} 오늘(${todayText}) ${chargeText}을 바로 결제합니다. 이 결제로 ${periodText} 이용합니다.`,
        },
        {
            label: '다음 결제',
            detail: `매월 ${billingDay}일.${billingDay > 28 ? ' 해당 일자가 없는 달에는 그 달의 마지막 날입니다.' : ''} 다음 결제 예정일은 ${nextBillingText}입니다.`,
        },
        {
            label: '결제 실패',
            detail: '처음 실패한 다음 날부터 3일간 하루 한 번 재시도하고, 재시도하는 동안에는 계속 이용할 수 있습니다. 마지막 시도까지 실패하면 서비스 이용이 종료되며 결과를 안내합니다.',
        },
        {
            label: '해지',
            detail: '대표 웹의 요금 결제 화면에서 해지를 신청할 수 있습니다. 이미 결제한 기간의 마지막 날까지 이용할 수 있고, 다음 회차는 청구하지 않습니다.',
        },
        {
            label: '환불 요청',
            detail: `해지와 별도로 ${PROT_EMAIL} 또는 ${PROT_PHONE}에 요청할 수 있습니다. 남은 기간의 이용료가 자동 환불되지는 않으며, 프로티는 센터의 계약 조건과 적용 법령에 따라 확인 결과를 안내합니다.`,
        },
    ];

    const closeModal = () => {
        if (!isSubmitting) onClose();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{isPayNow ? '이용요금 결제' : cardActionLabel}</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>
                    {isPayNow ? '결제 조건을 확인하고 동의하시면 등록하신 카드로 바로 결제돼요.' : '결제 조건을 확인하고 동의하시면 토스페이먼츠 카드 등록창이 열려요.'}
                </p>
            </div>

            <div className="pt-[18px] pr-[23.81px] pl-[24.02px]">
                <dl className="flex flex-col gap-[12px]">
                    {terms.map(term => (
                        <div key={term.label}>
                            <dt className={termClassName}>{term.label}</dt>
                            <dd className={detailClassName}>{term.detail}</dd>
                        </div>
                    ))}
                </dl>

                <p className={`mt-[14px] font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                    센터에서 회원에게 판매한 PT 상품 대금과 이 정기결제는 별도 거래입니다. 이 동의는 계약 당사자에 표시된 센터의 PROT 월 이용료에 적용됩니다.
                </p>

                <div className="mt-[14px] flex items-start gap-[12px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[14px] py-[12px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-[6px]">
                        <input type="checkbox" checked={isAgreed} onChange={event => setIsAgreed(event.target.checked)} disabled={isSubmitting} className="peer sr-only"/>
                        <AuthCheckBox checked={isAgreed}/>
                        <span className={`min-w-0 font-bold break-keep ${bodySmallClassName} ${primaryTextClassName}`}>위 결제 금액, 주기, 해지 및 환불 조건을 확인했고, 등록한 결제수단으로 센터 월 이용료를 정기 결제하는 데 동의합니다.</span>
                    </label>
                    <Link href={OWNER_TERMS_PATH} target="_blank" aria-label="파트너 서비스 이용약관 보기" className={`flex-none font-semibold underline underline-offset-2 ${bodySmallClassName} ${secondaryTextClassName}`}>약관</Link>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={isSubmitting} className={`${modalCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button
                    type="button"
                    onClick={() => onSubmit({agreed_amount: chargeAmount, agreed_billing_day: billingDay})}
                    disabled={!isAgreed || isSubmitting}
                    className={modalSaveButtonClassName}
                >
                    동의하고 {isPayNow ? `${chargeText} 바로 결제` : `${cardActionLabel} 후 ${chargeText} 바로 결제`}
                </button>
            </div>
        </CenterModal>
    );
}
