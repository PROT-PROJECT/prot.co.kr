'use client';

import {useEffect, useId, useRef, useState} from "react";
import {Capacitor} from "@capacitor/core";
import {ANONYMOUS, loadTossPayments} from "@tosspayments/tosspayments-sdk";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import Skeleton from "@/components/app/Skeleton";
import useAuth from "@/hooks/useAuth";
import {disabledPrimaryButtonClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {TOSS_CARD_REJECTED_CODE, TOSS_USER_CANCEL_CODE} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatPtProductPrice} from "@/lib/util/utils";
import {PT_ENTRY_NOTICE} from "@/lib/util/ptPeriod";

const paymentMethodSelector = 'toss-payment-method';
const agreementSelector = 'toss-payment-agreement';

const IOS_APP_SCHEME = 'protuser://';

// Figma '앱 결제 / 결제 취소', '승인 실패' (1836:39501, 39512). 결제 실패 주소로 돌아온 때(BookingScheduleForm)도 같은 문구를 쓴다
export const paymentCanceledNotice = {title: '결제 창을 닫았어요', description: '결제를 마치지 않았어요.\n결제할 내용을 확인하고 다시 진행해 주세요.', confirmLabel: '결제 화면으로'};
export const paymentRejectedNotice = {title: '결제가 승인되지 않았어요', description: '선택한 결제 수단을 확인하거나\n다른 수단으로 결제해 주세요.', confirmLabel: '다시 결제'};
const PAYMENT_METHOD_VARIANT_KEY = 'DEFAULT';
const AGREEMENT_VARIANT_KEY = 'AGREEMENT';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function TossPaymentSheet({isOpen, onClose, order, productPriceLabel, periodNotice, isOrderPending, successUrl, failUrl, children}) {
    const titleId = useId();
    const seller = useAuth().user?.center;
    const widgetsRef = useRef(null);
    const [widgetAmount, setWidgetAmount] = useState(null);
    const [isRequesting, setIsRequesting] = useState(false);
    const orderAmountRef = useRef(order.amount);
    orderAmountRef.current = order.amount;

    useEffect(() => {
        if (!isOpen) return;

        let isCanceled = false;
        let renderedWidgets = [];

        const renderWidgets = async () => {
            const tossPayments = await loadTossPayments(order.client_key ?? process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY);
            const widgets = tossPayments.widgets({customerKey: ANONYMOUS});
            const amount = orderAmountRef.current;
            await widgets.setAmount({currency: 'KRW', value: amount});

            if (isCanceled) return;

            renderedWidgets = await Promise.all([
                widgets.renderPaymentMethods({selector: `#${paymentMethodSelector}`, variantKey: PAYMENT_METHOD_VARIANT_KEY}),
                widgets.renderAgreement({selector: `#${agreementSelector}`, variantKey: AGREEMENT_VARIANT_KEY}),
            ]);

            if (isCanceled) {
                renderedWidgets.forEach(widget => widget.destroy());
                return;
            }

            widgetsRef.current = widgets;
            setWidgetAmount(amount);
        };

        renderWidgets().catch(error => {
            if (isCanceled) return;
            showAlert({title: '결제 화면을 불러오지 못했어요', description: error.message});
            onClose();
        });

        return () => {
            isCanceled = true;
            widgetsRef.current = null;
            setWidgetAmount(null);
            renderedWidgets.forEach(widget => widget.destroy());
        };
    }, [isOpen, order.client_key]);

    useEffect(() => {
        if (widgetAmount === null || widgetAmount === order.amount) return;

        let isCanceled = false;
        const amount = order.amount;

        widgetsRef.current.setAmount({currency: 'KRW', value: amount})
            .then(() => {
                if (!isCanceled) setWidgetAmount(amount);
            })
            .catch(error => {
                if (isCanceled) return;
                showAlert({title: '결제 금액을 바꾸지 못했어요', description: error.message});
                onClose();
            });

        return () => {
            isCanceled = true;
        };
    }, [widgetAmount, order.amount]);

    const requestPayment = async () => {
        setIsRequesting(true);

        try {
            const paymentRequest = {
                orderId: order.order_id,
                orderName: order.order_name,
                successUrl,
                failUrl,
            };
            if (Capacitor.getPlatform() === 'ios') paymentRequest.card = {appScheme: IOS_APP_SCHEME};

            await widgetsRef.current.requestPayment(paymentRequest);
        } catch (error) {
            if (error.code === TOSS_USER_CANCEL_CODE) {
                showConfirm(paymentCanceledNotice)
                    .then(answer => answer === false && onClose());
            } else if (error.code === TOSS_CARD_REJECTED_CODE) {
                showConfirm(paymentRejectedNotice)
                    .then(answer => answer && requestPayment());
            } else showAlert({title: '결제를 진행하지 못했어요', description: error.message});
        } finally {
            setIsRequesting(false);
        }
    };

    const isReady = widgetAmount !== null;
    const canRequest = widgetAmount === order.amount && !isRequesting && !isOrderPending;

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-h-[90dvh] overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[43.19px] pb-[calc(21.81px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={onClose} className="top-[0.19px]"/>

            <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>결제하기</h2>
            <div className="mt-[8px] flex items-start justify-between gap-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
                <span className={`min-w-0 font-normal wrap-anywhere ${secondaryTextClassName}`}>{order.order_name}</span>
                <span className={`flex-none font-bold whitespace-nowrap ${primaryTextClassName}`}>{productPriceLabel}</span>
            </div>

            {children}

            <p className={`mt-[12px] font-bold break-keep text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${primaryTextClassName}`}>{periodNotice && <>{periodNotice}<br/></>}{PT_ENTRY_NOTICE}</p>

            {/* 판매자와 통신판매중개자 표시 (이용약관의 문장 그대로) */}
            <p className={`mt-[12px] font-normal break-keep wrap-anywhere text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>
                {seller && <>판매 헬스장: {[seller.name, seller.address, seller.contact].filter(Boolean).join(' · ')}<br/></>}
                프로티는 통신판매중개자로서 이 상품의 판매계약 당사자가 아닙니다.
            </p>

            <p className={`mt-[12px] font-normal break-keep text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>카드, 계좌이체, 간편결제로 결제할 수 있어요</p>

            <div className="relative mt-[12px] min-h-[200px] overflow-hidden rounded-[var(--prot-shared-cornerradius-16,16px)] bg-[var(--prot-color-surface-default)]">
                {!isReady && <Skeleton className="absolute inset-0 rounded-[var(--prot-shared-cornerradius-16,16px)]"/>}
                <div id={paymentMethodSelector}/>
                <div id={agreementSelector}/>
            </div>

            <button
                type="button"
                onClick={requestPayment}
                disabled={!canRequest}
                className={`mt-[16px] h-[52px] w-full ${labelClassName} ${canRequest ? primaryButtonClassName : disabledPrimaryButtonClassName}`}
            >
                {`${formatPtProductPrice(order.amount)} 결제하기`}
            </button>
        </BottomSheet>
    );
}
