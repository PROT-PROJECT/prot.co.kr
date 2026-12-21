'use client';

import {Suspense} from "react";
import {useQuery} from "@tanstack/react-query";
import PeriodRangeFilter, {PeriodRangeFilterSkeleton, getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import DashboardKpiCard from "@/components/owner/DashboardKpiCard";
import useQueryForm from "@/hooks/useQueryForm";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";
import {formatChangeRate, formatDate, formatNumber, getChangeSign} from "@/lib/util/utils";

const kpiItems = [
    {key: 'users', icon: 'kpi_users', label: '앱 이용중 회원', unit: '명', valueKey: 'app_user_count', changeKey: 'app_user_change', changeType: 'count', help: '현재 PROT를 설치한 회원의 수를 의미해요'},
    {key: 'pt', icon: 'kpi_pt', label: 'PT 등록 건수', unit: '건', valueKey: 'pt_ticket_count', changeKey: 'pt_ticket_change_rate', changeType: 'rate', help: 'PROT를 통해 등록한 PT의 수를 의미해요'},
    {key: 'attendance', icon: 'kpi_attendance', label: '일일 앱 출석 회원수', unit: '명', valueKey: 'check_in_count', changeKey: 'check_in_change_rate', changeType: 'rate', help: 'PROT를 통해 오늘 하루동안 출석체크한 회원의 수를 의미해요'},
    {key: 'requests', icon: 'kpi_requests', label: '응답 대기 요청', unit: '건', valueKey: 'pending_inquiry_count', changeKey: 'pending_inquiry_change', changeType: 'count', help: 'PROT를 통해 헬스장에 문의한 대기 요청 건수를 의미해요.'},
];

const formatChange = (item, change) => {
    if (change === null) return null;
    const sign = getChangeSign(change);

    return item.changeType === 'rate'
        ? formatChangeRate(change)
        : `${sign}${formatNumber(Math.abs(change))} ${item.unit}`;
};

const periodPresetKeys = ['this_month', 'last_month', 'last_7_days', 'last_30_days'];

const periodRowClassName = 'justify-end pr-[27.56px]';

export default function DashboardKpiSection() {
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

function KpiSectionSkeleton() {
    return (
        <>
            <PeriodRangeFilterSkeleton className={periodRowClassName}/>
            <KpiCards isLoading/>
        </>
    );
}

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
