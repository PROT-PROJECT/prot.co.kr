'use client';

import {Suspense} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import {periodButtonBaseClassName} from "@/components/owner/PeriodFilter";
import {PeriodPicker, customPeriodKey, formatShortPeriodRange, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import useQueryForm from "@/hooks/useQueryForm";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import {formatChangeRate, formatDate, formatNumber, formatWon} from "@/lib/util/utils";

// 결제 내역(1:3427) 위쪽 기간 버튼과 숫자 카드. GET /api/owner/payments/summary (10 화면별 API 120)
// 기간은 처음에 이번달 1일 ~ 오늘(서버 기본과 같다)이고 버튼 글자는 '2026.05.01 - 05.20' 이다
//   오른쪽 위 기간 버튼은 PROT / Controls (Kind=Date range) 하나뿐이고 아래 화살표가 없어 대시보드 기간 버튼(PeriodFilter)과 모양이 달라 따로 그린다
//   누르면 기간 선택 달력을 펼친다 (PeriodPicker). Figma 에 달력이 없어서 대시보드와 같은 달력으로 정했다 (대표-4, 사용자 지시 12-10)
//   고른 기간은 주소(?summary_started_at=, ?summary_ended_at=)에 둔다. 아래 표(PaymentBoard)의 기간(?started_at=, ?ended_at=)과 따로 고르므로 키 이름을 나눴다
// 맨 위 큰 카드는 총결제액(환불 전, sales_amount)과 지난달 같은 기간 대비 '+18.2% MoM'(sales_change_rate, 서버 계산. 지난달 결제가 0 이면 '지난달 기록 없음')
//   아래 카드: 1회 PT 결제 금액과 건수, 정기권 / 1회(회원권 결제) 금액과 건수,
//   환불완료액(기간 안에 환불이 끝난 금액) '-₩1,240,000' 과 'N건 처리' (환불이 없으면 '₩0'), 순매출(총결제액 - 환불완료액)
//   Figma 에는 총결제액, 순매출을 나눈 시안이 없어 같은 숫자 카드로 그린다
// 숫자 카드는 회원 관리와 같은 PROT / Card (Kind=Metric) 라 대표 웹 숫자 카드(OwnerMetricCard)를 쓴다
// 받기 전과 기간을 바꿔 새로 받는 동안 숫자 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다

// 매출 카드 아래 줄. 지난달 매출이 없을 때의 문구는 Figma 에 없다. 이대로 정했다 (사용자 지시 12-01)
const getSalesChangeNote = (summary) => {
    if (summary.sales_change_rate !== null) return `${formatChangeRate(summary.sales_change_rate)} MoM`;

    return '지난달 기록 없음';
};

// 순매출은 환불이 결제보다 많은 기간이면 음수다
// 0 을 뒤집은 -0 은 '-0' 으로 찍혀 0 으로 바꾼다
const formatSignedWon = amount => (amount < 0 ? `-${formatWon(-amount)}` : formatWon(amount || 0));

const totalItem = {key: 'sales', label: '총결제액', getValue: summary => formatWon(summary.sales_amount), getNote: getSalesChangeNote};

const metricItems = [
    {key: 'single', label: '1회 PT 결제', getValue: summary => formatWon(summary.single_pt_amount), getNote: summary => `${formatNumber(summary.single_pt_count)}건`},
    {key: 'membership', label: '정기권 / 1회', getValue: summary => formatWon(summary.membership_amount), getNote: summary => `${formatNumber(summary.membership_count)}건`},
    // 환불이 없으면 '-' 없이 '₩0'
    {key: 'refund', label: '환불완료액', getValue: summary => formatSignedWon(-summary.refund_amount), getNote: summary => `${formatNumber(summary.refund_count)}건 처리`},
    {key: 'net', label: '순매출', getValue: summary => formatSignedWon(summary.sales_amount - summary.refund_amount), getNote: () => '총결제액 - 환불완료액'},
];

// 기간 (PROT / Controls Kind=Date range). 날짜 형식이 정해져 있어 Figma 폭(168.36px)에 가운데 정렬로 둔다. 해를 넘는 기간은 글자를 따라 늘어난다
const periodButtonClassName = `${periodButtonBaseClassName} h-[38px] min-w-[168.36px] justify-center gap-[12px] px-[7px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

// 기간 버튼 줄. Figma 는 버튼을 오른쪽 여백보다 0.36px 밖에 그렸다
const periodRowClassName = 'justify-end -mr-[0.36px]';

// 처음 기간 (서버 기본과 같은 이번달 1일 ~ 오늘). 기간 목록 버튼이 없어 달력으로 고른 기간(직접 설정)만 주소에 남는다
const periodPresetKeys = ['this_month'];

const calendarIcon = <ThemeImg className="size-[16px] flex-none" src="/images/owner-payments/icon_calendar.svg" darkSrc="/images/owner-common/icon_calendar_dark.svg" width={16} height={16} alt=""/>;

export default function PaymentSummarySection() {
    // 주소의 기간을 읽는 부분만 기다린다. 기다리는 동안은 받기 전과 같은 스켈레톤이다
    return (
        <Suspense fallback={<SummarySectionSkeleton/>}>
            <SummarySection/>
        </Suspense>
    );
}

function SummarySection() {
    const {form, setForm} = useQueryForm({summary_started_at: '', summary_ended_at: ''});
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod({period: customPeriodKey, started_at: form.summary_started_at, ended_at: form.summary_ended_at}, today, periodPresetKeys);
    const periodLabel = formatShortPeriodRange(selectedPeriod.range);

    // 기간을 바꿔 새 기간을 받는 동안(isPlaceholderData)에는 이전 기간 숫자 대신 스켈레톤을 둔다
    const {data: summary, isLoading, isPlaceholderData} = useQuery({
        queryKey: ['owner', 'payments', 'summary', selectedPeriod.range],
        queryFn: () => ownerPaymentsApi.summary(selectedPeriod.range).then(response => response.data.data),
    });

    return (
        <>
            <PeriodPicker
                selectedPeriod={selectedPeriod}
                today={today}
                onChange={period => setForm({summary_started_at: period.started_at, summary_ended_at: period.ended_at})}
                dateButton={{label: `기간 ${periodLabel}`, className: periodButtonClassName, content: <>{calendarIcon}{periodLabel}</>}}
                className={periodRowClassName}
            />
            <MetricCards summary={summary} isLoading={isLoading || isPlaceholderData}/>
        </>
    );
}

// 주소를 읽기 전 모습. 기간 글자 자리에 스켈레톤을 둔다 (미리 그려 둔 화면이면 날짜가 그 화면을 만든 날 기준이라 글자를 그리지 않는다)
function SummarySectionSkeleton() {
    return (
        <>
            <div className={`flex ${periodRowClassName}`}>
                <span className={periodButtonClassName}>{calendarIcon}<Skeleton as="span" className="inline-block h-[14px] w-[110px] rounded-[4px]"/></span>
            </div>
            <MetricCards isLoading/>
        </>
    );
}

// 숫자 카드. summary: 응답 (받지 못하면 undefined), isLoading: 받는 중
function MetricCards({summary, isLoading}) {
    const renderCard = (item, isLarge = false) => (
        <OwnerMetricCard
            key={item.key}
            isLarge={isLarge}
            isLoading={isLoading}
            metric={{label: item.label, value: summary === undefined ? '' : item.getValue(summary), note: summary === undefined ? '' : item.getNote(summary)}}
        />
    );

    return (
        <>
            {/* 숫자 카드. Figma 는 왼쪽 27.75px, 오른쪽 28.25px 여백으로 그렸다 */}
            <ul className="mt-[18px] mr-[0.25px] -ml-[0.25px] grid grid-cols-4 gap-[14px]">
                {renderCard(totalItem, true)}
                {metricItems.map(item => renderCard(item))}
            </ul>
        </>
    );
}
