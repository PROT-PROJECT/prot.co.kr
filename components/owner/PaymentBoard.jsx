'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import PaymentReceiptMenu from "@/components/owner/PaymentReceiptMenu";
import PaymentReceiptModal from "@/components/owner/PaymentReceiptModal";
import PaymentRefundModal from "@/components/owner/PaymentRefundModal";
import PaymentStatementModal from "@/components/owner/PaymentStatementModal";
import {PeriodPicker, customPeriodKey, formatShortPeriodRange, getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {FormatPaymentStatus, PaymentStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatListCountLabel, formatPaymentMethod, formatWon} from "@/lib/util/utils";
import TrainerInitialCircle from "@/components/owner/TrainerInitialCircle";
import {
    badgeTones,
    bodySmallClassName,
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

const statusBadgeTones = {
    [PaymentStatus.PAID]: badgeTones.success,
    [PaymentStatus.REFUNDED]: {
        className: 'bg-[var(--prot-color-supporting-fff8f7)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
};

const periodPresetKeys = ['last_7_days', 'last_30_days', 'this_month', 'last_month'];

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[minmax(0,147.29fr)_minmax(0,141.17fr)_minmax(0,138.28fr)_minmax(0,247.51fr)_minmax(0,126.08fr)_minmax(0,156.47fr)_104.91px_80.96px]';

const rowClassName = `h-[56.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `mt-[9px] pl-[14px] ${tableHeaderLabelClassName}`;

const cellTextClassName = `min-w-0 truncate pt-[18.34px] pl-[13.95px] ${bodySmallClassName}`;

const moreButtonClassName = `flex size-[28px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border ${borderColorClassName} ${surfaceClassName}`;

const periodButtonClassName = `flex h-[40px] min-w-[76px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[11px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${surfaceClassName} dark:border-[var(--prot-dark-surface-selected)]`;

const formatPeriodButtonLabel = selectedPeriod => (selectedPeriod.key === customPeriodKey ? formatShortPeriodRange(selectedPeriod.range) : selectedPeriod.label);

export default function PaymentBoard({className = ''}) {
    const {form, setForm} = useQueryForm({page: 1, ...getInitialPeriodForm(periodPresetKeys)});
    const [menuPaymentId, setMenuPaymentId] = useState(null);
    const [refundPayment, setRefundPayment] = useState(null);
    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [receiptPayment, setReceiptPayment] = useState(null);
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
    const [statementPayment, setStatementPayment] = useState(null);
    const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);

    const page = Math.max(form.page, 1);
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod(form, today, periodPresetKeys);
    const periodButtonLabel = formatPeriodButtonLabel(selectedPeriod);
    const listParams = {...selectedPeriod.range, page};

    const listQuery = useQuery({
        queryKey: ['owner', 'payments', 'list', listParams],
        queryFn: () => ownerPaymentsApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const payments = listQuery.data === undefined ? null : listQuery.data.data;

    const closeMenu = () => setMenuPaymentId(null);

    const openRefundModal = payment => {
        setRefundPayment(payment);
        setIsRefundModalOpen(true);
    };

    const openReceiptModal = payment => {
        setReceiptPayment(payment);
        setIsReceiptModalOpen(true);
    };

    const openStatementModal = payment => {
        setStatementPayment(payment);
        setIsStatementModalOpen(true);
    };

    return (
        <section aria-labelledby="payment-board-title" className={className}>
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id="payment-board-title" className={`mt-[13.84px] ml-[0.19px] min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>PT 등록 내역</h2>
                <PeriodPicker
                    presetKeys={periodPresetKeys}
                    selectedPeriod={selectedPeriod}
                    today={today}
                    onChange={period => setForm({...period, page: 1})}
                    listButton={{label: `기간 목록 ${periodButtonLabel}`, className: periodButtonClassName, content: `${periodButtonLabel} ↓`}}
                    className="flex-none"
                />
            </div>

            <div className={`mt-[10.25px] ${cardClassName}`}>
                <div role="table" aria-labelledby="payment-board-title" aria-busy={isListLoading}>
                    <div role="row" className={`-mt-[0.25px] h-[37.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`}>
                        <span role="columnheader" className={headerLabelClassName}>등록일</span>
                        <span role="columnheader" className={headerLabelClassName}>회원</span>
                        <span role="columnheader" className={headerLabelClassName}>트레이너</span>
                        <span role="columnheader" className={headerLabelClassName}>상품</span>
                        <span role="columnheader" className={headerLabelClassName}>결제 방식</span>
                        <span role="columnheader" className={headerLabelClassName}>금액</span>
                        <span role="columnheader" className={headerLabelClassName}>상태</span>
                        <span role="columnheader" className={headerLabelClassName}>비고</span>
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell" className="pt-[21px] pl-[14px]"><Skeleton className="h-[14px] w-[72px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[21px] pl-[13.61px]"><Skeleton className="h-[14px] w-[48px] rounded-[4px]"/></span>
                            <span role="cell" className="flex items-center gap-[8px] pt-[15.34px] pl-[13.95px]">
                                <Skeleton className="size-[26px] flex-none rounded-[13px]"/>
                                <Skeleton className="h-[14px] w-[44px] rounded-[4px]"/>
                            </span>
                            <span role="cell" className="pt-[21px] pl-[13.95px]"><Skeleton className="h-[14px] w-[96px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[21px] pl-[13.95px]"><Skeleton className="h-[14px] w-[64px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[21px] pl-[13.95px]"><Skeleton className="h-[14px] w-[80px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[18.92px] pl-[13.95px]"><Skeleton className="h-[19.33px] w-[44px] rounded-[100px]"/></span>
                            <span role="cell"/>
                        </div>
                    ))}

                    {!isListLoading && payments !== null && payments.length === 0 && (
                        <EmptyNotice className="px-[19.69px] py-[20px]">{selectedPeriod.key === customPeriodKey ? '이 기간' : selectedPeriod.label} 동안 받은 결제가 없어요</EmptyNotice>
                    )}

                    {!isListLoading && payments !== null && payments.map(payment => {
                        const isRefunded = payment.status === PaymentStatus.REFUNDED;
                        const paidAtLabel = formatDateTime(payment.paid_at, '.').slice(5);
                        return (
                            <div key={payment.id} role="row" className={rowClassName}>
                                <span role="cell" className={`min-w-0 truncate pt-[17.67px] pl-[14px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{paidAtLabel}</span>
                                <span role="cell" className={`min-w-0 truncate pt-[18.34px] pl-[13.61px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{payment.center_user.name}</span>
                                {payment.trainer === null ? (
                                    <span role="cell" className={`${cellTextClassName} font-semibold ${secondaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>
                                ) : (
                                    <span role="cell" className="flex min-w-0 items-center gap-[var(--prot-shared-itemspacing-8,8px)] pt-[15.34px] pl-[13.95px]">
                                        <TrainerInitialCircle name={payment.trainer.name} weightClassName="font-extrabold"/>
                                        <span className={`min-w-0 truncate font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{payment.trainer.name}</span>
                                    </span>
                                )}
                                <span role="cell" className={`${cellTextClassName} font-semibold ${primaryTextClassName}`}>{payment.product_name}</span>
                                <span role="cell" className={`${cellTextClassName} font-semibold ${secondaryTextClassName}`}>{formatPaymentMethod(payment)}</span>
                                <span role="cell" className={`${cellTextClassName} font-extrabold ${isRefunded ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]' : primaryTextClassName}`}>
                                    {isRefunded ? `- ${formatWon(payment.refund_amount)}` : formatWon(payment.amount)}
                                </span>
                                <span role="cell" className="min-w-0 pt-[18.92px] pl-[13.95px]">
                                    <OwnerDotBadge label={FormatPaymentStatus[payment.status]} tone={statusBadgeTones[payment.status]} className={tableDotBadgeClassName} dotClassName={tableDotBadgeDotClassName}/>
                                </span>
                                <span role="cell" className="flex items-start pt-[14.34px] pl-[13.95px]">
                                    <PaymentReceiptMenu
                                        label={`${paidAtLabel} ${payment.center_user.name} 결제`}
                                        isOpen={menuPaymentId === payment.id}
                                        onOpen={() => setMenuPaymentId(payment.id)}
                                        onClose={closeMenu}
                                        onPrintReceipt={payment.is_toss_payment === 1 ? () => openReceiptModal(payment) : null}
                                        onPrintStatement={() => openStatementModal(payment)}
                                        onRefund={payment.is_refundable === 1 ? () => openRefundModal(payment) : null}
                                        buttonClassName={moreButtonClassName}
                                    />
                                </span>
                            </div>
                        );
                    })}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '건'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.69px]"
                />
            </div>

            <PaymentReceiptModal payment={receiptPayment} isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)}/>
            <PaymentStatementModal payment={statementPayment} isOpen={isStatementModalOpen} onClose={() => setIsStatementModalOpen(false)}/>
            <PaymentRefundModal payment={refundPayment} isOpen={isRefundModalOpen} onClose={() => setIsRefundModalOpen(false)}/>
        </section>
    );
}
