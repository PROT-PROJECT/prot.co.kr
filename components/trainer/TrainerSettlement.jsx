'use client';

import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useTrainerSettlementQuery from "@/hooks/useTrainerSettlementQuery";
import trainerPaymentsApi from "@/lib/api/trainer/trainerPaymentsApi";
import {FormatPaymentStatus, PaymentStatus} from "@/enums/statuses";
import {formatNumber, formatSlashMonthDay} from "@/lib/util/utils";

const summaryItems = [
    {
        key: 'lesson_count',
        label: '총 PT',
        unit: '회',
        valueClassName: '-mt-[0.72px] text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]',
        valueSkeletonClassName: '-mt-[0.72px] py-[4px]',
        valueSkeletonBarClassName: 'h-[24px] w-[32px]',
        unitClassName: '-mt-[1.95px]',
    },
    {
        key: 'payment_count',
        label: '결제',
        unit: '건',
        valueClassName: '-mt-[0.72px] text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]',
        valueSkeletonClassName: '-mt-[0.72px] py-[4px]',
        valueSkeletonBarClassName: 'h-[24px] w-[24px]',
        unitClassName: '-mt-[1.95px]',
    },
    {
        key: 'settlement_amount',
        label: '예상 정산',
        unit: '원',
        valueClassName: 'mt-[2.33px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]',
        valueSkeletonClassName: 'mt-[2.33px] py-[4px]',
        valueSkeletonBarClassName: 'h-[16px] w-[72px]',
        unitClassName: 'mt-[3px]',
    },
];

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const unitBaseClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const summaryCardClassName = 'flex min-h-[91.145px] min-w-0 flex-col rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[10.61px] pl-[13.6px] whitespace-nowrap drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const paymentRowClassName = 'flex h-[69.712px] w-full items-start rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[15.6px] pl-[15.61px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const paymentListClassName = 'mt-[12.43px] flex flex-col gap-[10px]';

const skeletonPaymentCount = 3;

const refundedAmountTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function TrainerSettlement() {
    return (
        <>
            <SettlementSummary/>
            <h2 className={`mt-[29.76px] font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>결제 내역</h2>
            <PaymentList/>
        </>
    );
}

function SettlementSummary() {
    const {data: settlement, isLoading, isError} = useTrainerSettlementQuery();

    if (isError) return null;

    return (
        <ul aria-busy={isLoading || undefined} className="mt-[18.99px] grid grid-cols-3 gap-[10px]">
            {summaryItems.map(summaryItem => (
                <li key={summaryItem.key} className={summaryCardClassName}>
                    <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{summaryItem.label}</span>
                    {isLoading ? (
                        <div className={summaryItem.valueSkeletonClassName}>
                            <Skeleton className={`rounded-[4px] ${summaryItem.valueSkeletonBarClassName}`}/>
                        </div>
                    ) : (
                        <span className={`whitespace-normal wrap-anywhere font-extrabold ${summaryItem.valueClassName} ${primaryTextClassName}`}>{formatNumber(settlement[summaryItem.key])}</span>
                    )}
                    <span className={`${unitBaseClassName} ${summaryItem.unitClassName}`}>{summaryItem.unit}</span>
                </li>
            ))}
        </ul>
    );
}

function PaymentList() {
    const {data: payments, isLoading, isError} = useQuery({
        queryKey: ['trainer', 'payments'],
        queryFn: () => trainerPaymentsApi.index().then(response => response.data.data),
    });

    if (isLoading) {
        return (
            <ul aria-busy="true" className={paymentListClassName}>
                {Array.from({length: skeletonPaymentCount}, (_, index) => (
                    <li key={index} className={paymentRowClassName}>
                        <div className="flex min-w-0 flex-1 flex-col pt-[11.6px]">
                            <div className="py-[4px]">
                                <Skeleton className="h-[16px] w-[56px] rounded-[4px]"/>
                            </div>
                            <div className="-mt-[1.28px] py-[3px]">
                                <Skeleton className="h-[14px] w-[32px] rounded-[4px]"/>
                            </div>
                        </div>
                        <div className="w-[105px] flex-none self-center py-[3px]">
                            <Skeleton className="h-[14px] w-[64px] rounded-[4px]"/>
                        </div>
                        <div className="ml-[3.44px] size-[19.9975px] flex-none self-center"/>
                    </li>
                ))}
            </ul>
        );
    }

    if (isError) return null;

    if (payments.length === 0) return <EmptyNotice className="mt-[12.43px]">이번달 결제 내역이 없어요</EmptyNotice>;

    return (
        <ul className={paymentListClassName}>
            {payments.map(payment => {
                const isRefunded = payment.status === PaymentStatus.REFUNDED;

                return (
                    <li key={payment.id}>
                        <div className={paymentRowClassName}>
                            <div className="flex min-w-0 flex-1 flex-col pt-[11.6px]">
                                <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{payment.center_user.name}</span>
                                <span className={`-mt-[1.28px] font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>
                                    {isRefunded ? `${formatSlashMonthDay(payment.paid_at)} ${FormatPaymentStatus[PaymentStatus.REFUNDED]}` : formatSlashMonthDay(payment.paid_at)}
                                </span>
                            </div>
                            <span className={`relative top-[0.14px] w-[105px] flex-none self-center font-extrabold whitespace-nowrap ${bodySmallClassName} ${isRefunded ? refundedAmountTextClassName : primaryTextClassName}`}>{isRefunded ? `- ${formatNumber(payment.refund_amount)}원` : `${formatNumber(payment.amount)}원`}</span>
                            <ThemeImg className="ml-[3.44px] flex-none self-center opacity-35" src="/images/trainer-settlement/icon_chevron_right.svg" darkSrc="/images/trainer-settlement/icon_chevron_right_dark.svg" width={19.9975} height={19.9975} alt=""/>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
