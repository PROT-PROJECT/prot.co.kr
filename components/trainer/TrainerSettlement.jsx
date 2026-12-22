'use client';

import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useTrainerSettlementQuery from "@/hooks/useTrainerSettlementQuery";
import trainerPaymentsApi from "@/lib/api/trainer/trainerPaymentsApi";
import {FormatPaymentStatus, PaymentStatus} from "@/enums/statuses";
import {formatNumber, formatSlashMonthDay} from "@/lib/util/utils";

/*
 * 트레이너앱 이번달 PT 현황의 요약 카드와 결제 내역 (10 화면별 API 83)
 * 요약 카드: GET /api/trainer/settlement 의 lesson_count(총 PT), payment_count(결제), settlement_amount(예상 정산). 홈 이번달 요약 카드와 같은 쿼리다
 * 결제 내역: GET /api/trainer/payments. 지금 센터에서 내가 담당인 이번달 결제가 최근 결제순으로 모두 온다 (페이지 없음)
 *   행은 회원 이름, 결제한 날(5/12), 금액(90,000원)이다. 환불한 결제(REFUNDED)도 같은 행으로 오고 날짜 옆에 결제 상태 이름('환불')을 붙인다
 * 둘 다 지금 센터가 없으면 서버가 0 과 빈 목록을 준다. 대표가 결제를 기록할 수 있어 기본 staleTime(30초)을 따르고, 수업 종료가 요약을 무효화한다 (LessonEndBar)
 * 결제 내역 행은 Figma 에 오른쪽 화살표가 있지만 연결과 결제 상세 화면이 없어, 누를 수 없는 행으로 두고 화살표를 흐리게(opacity 35%) 그린다 (회원앱 마이피티 지난 수업과 같은 처리, 사용자 지시 12-01)
 */

// 요약 카드. 예상 정산만 금액이 길어 Figma 가 값을 한 단계 작은 글자(Body 16px)로 그렸다
// 단위(회, 건, 원)는 Figma 에서 결제, 예상 정산 카드는 카드 안 위 59.94px, 총 PT 카드만 64.89px 에 있다. 많은 쪽 자리로 맞춘다
// valueSkeletonClassName: 받기 전 값 자리 (글자 크기만큼의 막대와 줄 높이와의 차이)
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

// 요약 카드. 다크 시안은 그림자가 없다
const summaryCardClassName = 'flex min-h-[91.145px] min-w-0 flex-col rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[10.61px] pl-[13.6px] whitespace-nowrap drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// 결제 내역 행 (PROT / Card Kind=Request 102). 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const paymentRowClassName = 'flex h-[69.712px] w-full items-start rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[15.6px] pl-[15.61px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const paymentListClassName = 'mt-[12.43px] flex flex-col gap-[10px]';

// 받기 전 결제 행 수 (Figma 예시 3행)
const skeletonPaymentCount = 3;

// 환불한 결제의 금액 글자색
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

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 카드 자리는 비운다
    if (isError) return null;

    return (
        // Figma 세 카드는 같은 폭(110px)에 10px 간격이다. 화면 폭에 따라 같이 늘어난다
        <ul aria-busy={isLoading || undefined} className="mt-[18.99px] grid grid-cols-3 gap-[10px]">
            {summaryItems.map(summaryItem => (
                <li key={summaryItem.key} className={summaryCardClassName}>
                    <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{summaryItem.label}</span>
                    {/* 값은 API 값이라 카드 폭을 넘으면 다음 줄로 넘기고 카드가 늘어난다 (금액이 잘려 보이지 않게) */}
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

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    if (payments.length === 0) return <EmptyNotice className="mt-[12.43px]">이번달 결제 내역이 없어요</EmptyNotice>;

    return (
        <ul className={paymentListClassName}>
            {payments.map(payment => {
                const isRefunded = payment.status === PaymentStatus.REFUNDED;

                return (
                    <li key={payment.id}>
                        <div className={paymentRowClassName}>
                            {/* 회원 이름은 API 값이라 길면 한 줄로 말줄임한다 */}
                            <div className="flex min-w-0 flex-1 flex-col pt-[11.6px]">
                                <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{payment.center_user.name}</span>
                                {/* 환불한 결제는 날짜 옆에 '환불' 을 붙이고 금액은 '- 환불 금액' 을 회색으로 쓴다. Figma 에 없는 모습이라 이대로 정했다 (사용자 지시 11-25, 12-01, 확정된 것 트레이너연동-24) */}
                                <span className={`-mt-[1.28px] font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>
                                    {isRefunded ? `${formatSlashMonthDay(payment.paid_at)} ${FormatPaymentStatus[PaymentStatus.REFUNDED]}` : formatSlashMonthDay(payment.paid_at)}
                                </span>
                            </div>
                            {/* Figma 금액은 105px 상자 왼쪽에 붙어 있어 행마다 금액 시작 자리가 같다. 행 가운데보다 0.14px 아래에 있다 */}
                            {/* 환불한 결제는 대표 웹 결제 내역처럼 환불 금액(부분 환불이면 결제 금액보다 작다) 앞에 '-' 를 붙이고, 받은 돈과 구분되게 회색 글자로 쓴다 (대표 웹은 빨간 글자) */}
                            <span className={`relative top-[0.14px] w-[105px] flex-none self-center font-extrabold whitespace-nowrap ${bodySmallClassName} ${isRefunded ? refundedAmountTextClassName : primaryTextClassName}`}>{isRefunded ? `- ${formatNumber(payment.refund_amount)}원` : `${formatNumber(payment.amount)}원`}</span>
                            <ThemeImg className="ml-[3.44px] flex-none self-center opacity-35" src="/images/trainer-settlement/icon_chevron_right.svg" darkSrc="/images/trainer-settlement/icon_chevron_right_dark.svg" width={19.9975} height={19.9975} alt=""/>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
