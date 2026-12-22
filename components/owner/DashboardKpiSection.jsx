'use client';

import {Suspense} from "react";
import {useQuery} from "@tanstack/react-query";
import PeriodRangeFilter, {PeriodRangeFilterSkeleton, getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import DashboardKpiCard from "@/components/owner/DashboardKpiCard";
import useQueryForm from "@/hooks/useQueryForm";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";
import {formatChangeRate, formatDate, formatNumber, getChangeSign} from "@/lib/util/utils";

// 대시보드(1:88) 위쪽 기간 버튼과 KPI 카드 4개. GET /api/owner/dashboard (03 화면별 API 97)
// 기간은 기간 버튼(달력)과 기간 목록 버튼으로 고르고 주소(?period=, ?started_at=, ?ended_at=)에 둔다 (PeriodRangeFilter, 대표-4). 처음은 이번 달(1일 ~ 오늘)이다
//   기간 목록의 기간은 화면을 그릴 때의 오늘을 기준으로 세서, 고른 기간의 날짜를 쿼리 키와 API 에 넘긴다. 화면을 열어둔 채 날이 바뀌면 기간을 다시 고르거나 새로고침해야 새 날 기준이 된다
//   다른 화면에서 KPI 를 다시 받게 할 때는 ['owner', 'dashboard', 'kpi'] 를 무효화한다 (기간마다 키가 따로다)
// 숫자 줄은 '313 명' 처럼 숫자와 단위 사이를 띄운다 (Figma 카드 4개 중 3개가 띄웠다. 앱 이용중 회원만 '312명')
// 지난달 대비: 회원 수와 응답 대기는 차이('+9 명', '−3 건'), PT 등록과 출석은 바뀐 비율('+12.4%'). 줄어들면 Figma 처럼 마이너스 기호(−)를 쓰고 빨간 글자다
//   지난달 값이 0 이라 비율을 낼 수 없으면 서버가 null 을 주고, 그때는 '지난달 기록 없음' 으로 쓴다 (Figma 에 없음. 이대로 정했다, 사용자 지시 12-01, 확정된 것 대표연동-5 일부)

// 카드 순서와 응답 값. changeType: 'count' 는 차이, 'rate' 는 비율
const kpiItems = [
    {key: 'users', icon: 'kpi_users', label: '앱 이용중 회원', unit: '명', valueKey: 'app_user_count', changeKey: 'app_user_change', changeType: 'count', help: '현재 PROT를 설치한 회원의 수를 의미해요'},
    {key: 'pt', icon: 'kpi_pt', label: 'PT 등록 건수', unit: '건', valueKey: 'pt_ticket_count', changeKey: 'pt_ticket_change_rate', changeType: 'rate', help: 'PROT를 통해 등록한 PT의 수를 의미해요'},
    {key: 'attendance', icon: 'kpi_attendance', label: '일일 앱 출석 회원수', unit: '명', valueKey: 'check_in_count', changeKey: 'check_in_change_rate', changeType: 'rate', help: 'PROT를 통해 오늘 하루동안 출석체크한 회원의 수를 의미해요'},
    {key: 'requests', icon: 'kpi_requests', label: '응답 대기 요청', unit: '건', valueKey: 'pending_inquiry_count', changeKey: 'pending_inquiry_change', changeType: 'count', help: 'PROT를 통해 헬스장에 문의한 대기 요청 건수를 의미해요.'},
];

// 지난달 대비 줄의 앞 글자. 비율을 낼 수 없으면(null) null
const formatChange = (item, change) => {
    if (change === null) return null;
    const sign = getChangeSign(change);

    return item.changeType === 'rate'
        ? formatChangeRate(change)
        : `${sign}${formatNumber(Math.abs(change))} ${item.unit}`;
};

// 기간 목록 (첫 값이 처음 값이다)
const periodPresetKeys = ['this_month', 'last_month', 'last_7_days', 'last_30_days'];

// 기간 버튼 줄. 오른쪽 여백은 Figma 값이다
const periodRowClassName = 'justify-end pr-[27.56px]';

export default function DashboardKpiSection() {
    // 주소의 기간을 읽는 부분만 기다린다. 기다리는 동안은 받기 전과 같은 스켈레톤이다
    return (
        <Suspense fallback={<KpiSectionSkeleton/>}>
            <KpiSection/>
        </Suspense>
    );
}

function KpiSection() {
    const {form, setForm} = useQueryForm(getInitialPeriodForm(periodPresetKeys));
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod(form, today, periodPresetKeys);

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 받기 전에는 스켈레톤을 두고, 받지 못하면 숫자 자리를 비운다
    // 기간을 바꿔 새 기간을 받는 동안(isPlaceholderData)에는 이전 기간 숫자 대신 스켈레톤을 둔다
    const {data: dashboard, isLoading, isPlaceholderData} = useQuery({
        queryKey: ['owner', 'dashboard', 'kpi', selectedPeriod.range],
        queryFn: () => ownerDashboardApi.index(selectedPeriod.range).then(response => response.data.data),
    });

    return (
        <>
            <PeriodRangeFilter presetKeys={periodPresetKeys} selectedPeriod={selectedPeriod} today={today} onChange={setForm} className={periodRowClassName}/>
            <KpiCards dashboard={dashboard} isLoading={isLoading || isPlaceholderData}/>
        </>
    );
}

// 주소를 읽기 전 모습. 기간 버튼 두 개는 글자 자리에 스켈레톤을 둔다
function KpiSectionSkeleton() {
    return (
        <>
            <PeriodRangeFilterSkeleton className={periodRowClassName}/>
            <KpiCards isLoading/>
        </>
    );
}

// KPI 카드 4개. dashboard: 응답 (받지 못하면 undefined), isLoading: 받는 중
function KpiCards({dashboard, isLoading}) {
    return (
        <div className="mt-[15px] grid grid-cols-4 gap-[14px] px-[28px]">
            {kpiItems.map(item => {
                if (isLoading) return <DashboardKpiCard key={item.key} kpi={item} isLoading/>;
                if (dashboard === undefined) return <DashboardKpiCard key={item.key} kpi={{...item, value: null, delta: null}}/>;

                const change = dashboard[item.changeKey];
                const kpi = {
                    ...item,
                    value: `${formatNumber(dashboard[item.valueKey])} ${item.unit}`,
                    delta: formatChange(item, change),
                    isDecrease: change !== null && change < 0,
                };
                return <DashboardKpiCard key={item.key} kpi={kpi}/>;
            })}
        </div>
    );
}
