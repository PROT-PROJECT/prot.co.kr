'use client';

import {useState, useRef} from "react";
import {useQuery} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import PaymentReceiptMenu from "@/components/owner/PaymentReceiptMenu";
import PaymentReceiptModal from "@/components/owner/PaymentReceiptModal";
import PaymentRegisterModal from "@/components/owner/PaymentRegisterModal";
import PaymentRefundModal from "@/components/owner/PaymentRefundModal";
import PaymentRefundRecordModal from "@/components/owner/PaymentRefundRecordModal";
import OwnerEmptyState from "@/components/owner/OwnerEmptyState";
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

// 결제 내역의 PT 등록 내역(제목, 기간 고르기, 결제 표, 페이지 번호). Figma 결제내역01(1:3427), 다크(31:37210)
// 표: GET /api/owner/payments (started_at, ended_at, page. 10건씩, 최근 결제부터, 10 화면별 API 120). PT 결제와 회원권 결제가 같이 나온다
//   기간과 페이지는 주소(?period=, ?started_at=, ?ended_at=, ?page=)에 둬서 뒤로가기, 새로고침에도 남는다. 처음 기간은 버튼 글자대로 최근 7일(오늘 포함 7일, 한국 날짜)이다
//   받기 전과 기간, 페이지를 바꿔 새로 받는 동안 표 행, 건수 글자 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다
//   1보다 작은 페이지는 1, 마지막보다 뒤 페이지는 마지막 페이지로 옮긴다 (useListPageClamp)
// 최근 7일 ↓ 을 누르면 기간 목록(최근 7일, 최근 30일, 이번 달, 지난달, 직접 설정)을 펼치고, 직접 설정은 기간 선택 달력을 펼친다 (PeriodPicker)
//   Figma 에 기간 목록이 없어서 대시보드 기간 목록과 같은 모양으로 정했다 (대표-4, 사용자 지시 12-10). 버튼 글자는 고른 기간 이름이고 직접 설정은 날짜 '2026.11.05 - 11.20' 이다
//   기간을 바꾸면 첫 페이지로 간다. 위쪽 숫자 카드의 기간(PaymentSummarySection)과는 따로 고른다
// 행 값: 등록일 '05.20 14:22'(결제 시각), 회원, 트레이너(회원권 결제처럼 트레이너가 없으면 '—'), 상품 이름, 결제 방식 '카드 일시불', '카드 3개월', '현금', '계좌이체',
//   금액 '₩2,640,000'(환불한 결제는 환불 금액 '- ₩1,380,000'), 상태 뱃지 완료, 환불
// 비고 칸 더보기(⋯)는 증빙 출력 메뉴(1:3423)를 연다 (PaymentReceiptMenu). Figma 연결은 없다. 거래명세서 출력은 거래명세서 모달(PaymentStatementModal)을 띄우고,
//   영수증 출력은 회원앱에서 토스로 받은 결제(is_toss_payment 1)에만 있고 영수증 모달(PaymentReceiptModal)을 띄운다. 서버가 환불할 수 있다고 내려준 결제(is_refundable 1)만 메뉴에 환불하기가 있다 (PaymentRefundModal)
//   환불한 결제와 회원앱에서 결제했지만 트레이너가 아직 수락하지 않은 예약 신청의 결제는 0 이다 (반려나 회원 취소로 전액 환불된다, 사용자 지시 11-30)
// 표 행끼리 다르게 그린 것
//   마지막 행(송예진)만 행 묶음 없이 낱개 글자로 그려져 아래 선이 없고 글자, 아바타가 0.05 ~ 0.73px 어긋나 있다. 다른 행과 같은 행으로 그린다
//   트레이너 아바타: 박정호 트레이너만 분홍 그라데이션이다. 다른 행(avatar/background #646464)과 같게 맞춘다 (다크 시안은 모든 행이 background/secondary)
// 회원 칸 글자만 다른 칸(13.95px)보다 0.34px 왼쪽(13.61px)에서 시작한다. 모든 행이 같아서 Figma 값 그대로 둔다
// 글자가 길면 칸 안에서 한 줄로 말줄임한다

// 상태 뱃지 색. 환불 색은 이 화면에만 있다. 뱃지 높이, 여백은 회원 관리와 같은 tableDotBadgeClassName 이다
const statusBadgeTones = {
    [PaymentStatus.PAID]: badgeTones.success,
    [PaymentStatus.REFUNDED]: {
        className: 'bg-[var(--prot-color-supporting-fff8f7)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
};

// 기간 목록 (첫 값이 처음 값이다)
const periodPresetKeys = ['last_7_days', 'last_30_days', 'this_month', 'last_month'];

// 한 페이지 행 수 (서버 기본 10). 받기 전 스켈레톤 행 수도 같다
const skeletonRowCount = 10;

// 표 칸 (카드 테두리 안쪽 기준). Figma 1440 화면에서 등록일 147.29px, 회원 141.17px, 트레이너 138.28px, 상품 247.51px, 결제 방식 126.08px, 금액 156.47px, 상태 104.91px, 비고 80.96px
// 글자 칸은 화면 폭을 따라 같은 비율로 늘고 준다
const columnsClassName = 'grid grid-cols-[minmax(0,147.29fr)_minmax(0,141.17fr)_minmax(0,138.28fr)_minmax(0,247.51fr)_minmax(0,126.08fr)_minmax(0,156.47fr)_104.91px_80.96px]';

const rowClassName = `h-[56.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `mt-[9px] pl-[14px] ${tableHeaderLabelClassName}`;

// 행 글자 칸. 글자는 행 위 18.34px 에서 시작한다
const cellTextClassName = `min-w-0 truncate pt-[18.34px] pl-[13.95px] ${bodySmallClassName}`;

// 비고 칸 더보기 (PROT / Icon Button Kind=Icon Button 49). 테두리 1px 안쪽 여백 5px
const moreButtonClassName = `flex size-[28px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border ${borderColorClassName} ${surfaceClassName}`;

// 기간 버튼 (PROT / Controls Kind=Secondary, Size=Small). 수정본은 글자가 Label small SemiBold(12px)이고 76x40px 다
// 기간 이름이 바뀌어 폭은 Figma 폭(76px)부터 글자를 따라 늘고, 글자는 가운데다 (테두리 포함 양옆 12px)
const periodButtonClassName = `flex h-[40px] min-w-[76px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[11px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${surfaceClassName} dark:border-[var(--prot-dark-surface-selected)]`;

// 기간 버튼 글자. 직접 설정은 고른 날짜 '2026.11.05 - 11.20' 이다
const formatPeriodButtonLabel = selectedPeriod => (selectedPeriod.key === customPeriodKey ? formatShortPeriodRange(selectedPeriod.range) : selectedPeriod.label);

export default function PaymentBoard({className = ''}) {
    const {form, setForm} = useQueryForm({page: 1, ...getInitialPeriodForm(periodPresetKeys)});
    const [menuPaymentId, setMenuPaymentId] = useState(null);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
    // 환불 모달의 결제. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [refundPayment, setRefundPayment] = useState(null);
    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [recordPayment, setRecordPayment] = useState(null);
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
    // 영수증 모달, 거래명세서 모달의 결제. 환불 모달과 같은 이유로 닫을 때 비우지 않는다
    const [receiptPayment, setReceiptPayment] = useState(null);
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
    const [statementPayment, setStatementPayment] = useState(null);
    const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
    const [detailPayment, setDetailPayment] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const openDetail = payment => {
        setDetailPayment(payment);
        setIsDetailOpen(true);
    };

    const page = Math.max(form.page, 1);
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod(form, today, periodPresetKeys);
    const periodButtonLabel = formatPeriodButtonLabel(selectedPeriod);
    const listParams = {...selectedPeriod.range, page};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const listQuery = useQuery({
        queryKey: ['owner', 'payments', 'list', listParams],
        queryFn: () => ownerPaymentsApi.index(listParams).then(response => response.data),
    });
    const periodRef = useRef(null);
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const payments = listQuery.data === undefined ? null : listQuery.data.data;

    const closeMenu = () => setMenuPaymentId(null);

    const openRefundModal = payment => {
        setRefundPayment(payment);
        setIsRefundModalOpen(true);
    };

    const openRecordModal = payment => {
        setRecordPayment(payment);
        setIsRecordModalOpen(true);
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
            {/* 제목과 기간. 제목 글자는 기간 버튼 위 13.84px 아래에서 시작한다 */}
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id="payment-board-title" className={`mt-[13.84px] ml-[0.19px] min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>PT 등록 내역</h2>
                <div className="ml-auto flex flex-none items-start gap-[8px]">
                <button type="button" onClick={() => setIsRegisterModalOpen(true)} className={`flex h-[40px] flex-none cursor-pointer items-center rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[16px] font-bold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>
                    현장 결제 등록
                </button>
                {/* 기간 목록 버튼. 기간을 바꾸면 첫 페이지로 간다 */}
                <div ref={periodRef} className="contents">
                    <PeriodPicker
                        presetKeys={periodPresetKeys}
                        selectedPeriod={selectedPeriod}
                        today={today}
                        onChange={period => setForm({...period, page: 1})}
                        listButton={{label: `기간 목록 ${periodButtonLabel}`, className: periodButtonClassName, content: `${periodButtonLabel} ↓`}}
                        className="flex-none"
                    />
                </div>
                </div>
            </div>

            {/* 결제 표 카드. 제목 글자 아래 10.25px 에서 시작한다. 다크 시안은 그림자가 없다 */}
            <div className={`mt-[10.25px] ${cardClassName}`}>
                <div role="table" aria-labelledby="payment-board-title" aria-busy={isListLoading}>
                    {/* 머리 칸. Figma 는 카드 위 테두리에 0.25px 걸쳐 그렸다 */}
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
                        <OwnerEmptyState title="해당 기간에 내역이 없습니다" description="조회 기간을 넓혀 다시 확인해 보세요." actionLabel="기간 변경" onAction={() => periodRef.current.querySelector('button').click()}/>
                    )}

                    {!isListLoading && payments !== null && payments.map(payment => {
                        const isRefunded = payment.status === PaymentStatus.REFUNDED;
                        const paidAtLabel = formatDateTime(payment.paid_at, '.').slice(5);
                        return (
                            <div key={payment.id} role="row" className={`cursor-pointer ${rowClassName}`} onClick={event => {
                                    // 행 안의 버튼과 더보기 메뉴는 제 일만 한다
                                    if (!event.target.closest('button, input, label, [role="menu"]')) openDetail(payment);
                                }}>
                                {/* 등록일 글자만 다른 칸보다 0.67px 위에 있다 */}
                                <span role="cell" className={`min-w-0 truncate pt-[17.67px] pl-[14px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{paidAtLabel}</span>
                                <span role="cell" className={`min-w-0 truncate pt-[18.34px] pl-[13.61px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}><button type="button" aria-haspopup="dialog" onClick={() => openDetail(payment)} className="max-w-full cursor-pointer truncate font-bold">{payment.center_user.name}</button></span>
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
                                {/* 환불 금액은 밝은 시안에서 빨간 글자(PROT/Light/brand/ctaAccessible), 다크 시안은 흰 글자다 */}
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
                                        // 서버가 기록 수를 주지 않으면(배포 전) 메뉴를 두지 않는다
                                        onRefundRecord={payment.refund_record_count !== undefined ? () => openRecordModal(payment) : null}
                                        buttonClassName={moreButtonClassName}
                                    />
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* 건수와 페이지 번호. 페이지 번호는 카드 가운데, 건수 글자는 그보다 5px 아래에 있다. 받기 전에는 건수 글자 자리에 스켈레톤을 둔다 */}
                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '건'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.69px]"
                />
            </div>

            <PaymentRegisterModal isOpen={isRegisterModalOpen} onClose={() => setIsRegisterModalOpen(false)}/>
            <PaymentReceiptModal payment={receiptPayment} isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)}/>
            {/* Figma 15 결제 / 상세 */}
            <ConfirmModal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={detailPayment === null ? '' : `${detailPayment.membership_id ? '' : 'PT '}등록 내역`}
                description={detailPayment && [formatDateTime(detailPayment.paid_at, '.'), formatPaymentMethod(detailPayment), FormatPaymentStatus[detailPayment.status]].filter(Boolean).join(' · ')}
                cancelLabel="닫기" onCancel={() => setIsDetailOpen(false)} confirmLabel="증빙 출력" onConfirm={() => {
                    openStatementModal(detailPayment);
                    setIsDetailOpen(false);
                }}>
                {detailPayment && detailBox(`${detailPayment.center_user.name} 회원${detailPayment.trainer === null ? '' : ` · ${detailPayment.trainer.name} 트레이너`}\n${detailPayment.product_name} · ${formatWon(detailPayment.amount)}${detailPayment.status === PaymentStatus.REFUNDED ? ` · 환불 ${formatWon(detailPayment.refund_amount)}` : ''}`)}
            </ConfirmModal>
            <PaymentStatementModal payment={statementPayment} isOpen={isStatementModalOpen} onClose={() => setIsStatementModalOpen(false)}/>
            <PaymentRefundModal payment={refundPayment} isOpen={isRefundModalOpen} onClose={() => setIsRefundModalOpen(false)}/>
            <PaymentRefundRecordModal payment={recordPayment} isOpen={isRecordModalOpen} onClose={() => setIsRecordModalOpen(false)}/>
        </section>
    );
}
