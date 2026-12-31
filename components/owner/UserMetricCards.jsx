'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import useOwnerCenterUserSummaryQuery from "@/hooks/useOwnerCenterUserSummaryQuery";
import {UserStatus} from "@/enums/statuses";
import {secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {formatNumber} from "@/lib/util/utils";

// 회원 관리(1:2556) 위쪽 숫자 카드 4개. GET /api/owner/center-users/summary (11 화면별 API 106)
// 전체 회원 total_count 와 '+N 이번달'(joined_this_month_count), PT 진행 중 pt_active_count 와 '재등록률 N%'(re_registration_rate),
// 이탈 위험은 휴면(DORMANT, 14일 이상 미출입), 만료 임박 (7일)은 만료 임박(EXPIRING) 인원이다 (설계 11 status_counts)
// 재등록률은 지난달에 만료·소진한 회원 기준이다 (re_registration, 시설 회원권과 PT 를 나눔). 카드에는 PT 값을, 회원 관리의 카드 아래 줄에는 둘 다 쓴다. 이 줄은 Figma 에 없는 예비 시안이다
// re_registration 이 없는 응답(PHP)이면 예전처럼 re_registration_rate 를 쓴다. 끝난 일반 PT 이용권이 있는 회원이 없으면 서버가 null 을 줘서 '재등록률 기록 없음' 으로 쓴다 (대시보드 KPI 의 '지난달 기록 없음' 과 같은 방식. 이대로 정했다, 사용자 지시 12-01, 확정된 것 대표연동-9 일부)
// 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 숫자 자리를 비운다
// 트레이너 관리 숫자 카드(TrainerMetricCards)도 PT 진행 중, 이탈 위험, 만료 임박 카드를 같은 값으로 그린다 (centerUserMetricItems)

// 재등록률 줄. 재등록률을 낼 수 없을 때의 문구는 Figma 에 없다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-9 일부)
const formatReRegistration = ({target_count: targets, re_count: renewed, rate, provisional}) => (
    targets === 0 ? '대상 없음' : `${rate}% · ${formatNumber(renewed)}명 / ${formatNumber(targets)}명${provisional ? ' (잠정)' : ''}`
);

const getReRegistrationNote = (summary) => {
    if (summary.re_registration) return `재등록 ${formatReRegistration(summary.re_registration.pt)}`;
    if (summary.re_registration_rate !== null) return `재등록률 ${summary.re_registration_rate}%`;

    return '재등록률 기록 없음';
};

// 회원 요약으로 그리는 카드 가운데 트레이너 관리와 같이 쓰는 세 장
export const centerUserMetricItems = [
    {key: 'pt', label: 'PT 진행 중', getValue: summary => summary.pt_active_count, getNote: getReRegistrationNote},
    {key: 'churn', label: '이탈 위험', getValue: summary => summary.status_counts[UserStatus.DORMANT], getNote: () => '14일 이상 미출입'},
    {key: 'expiring', label: '만료 임박 (7일)', getValue: summary => summary.status_counts[UserStatus.EXPIRING], getNote: () => '재등록 안내 필요'},
];

const metricItems = [
    {key: 'total', label: '전체 회원', getValue: summary => summary.total_count, getNote: summary => `+${formatNumber(summary.joined_this_month_count)} 이번달`},
    ...centerUserMetricItems,
];

// 카드 한 장의 값 (OwnerMetricCard 의 metric). 요약을 받지 못했으면(undefined) 숫자와 아래 줄을 비운다
export const toMetric = (item, summary) => ({
    label: item.label,
    value: summary === undefined ? '' : `${formatNumber(item.getValue(summary))}명`,
    note: summary === undefined ? '' : item.getNote(summary),
});

export default function UserMetricCards() {
    const {data: summary, isLoading} = useOwnerCenterUserSummaryQuery();

    const reRegistration = summary?.re_registration;

    return (
        <>
            {/* Figma 는 왼쪽 27.56px, 오른쪽 28.44px 여백으로 그렸다 */}
            <ul className="mr-[0.44px] -ml-[0.44px] grid grid-cols-4 gap-[14px]">
                {metricItems.map(item => <OwnerMetricCard key={item.key} isLoading={isLoading} metric={toMetric(item, summary)}/>)}
            </ul>
            {reRegistration && (
                <p className={`mt-[8px] text-right text-[12px] leading-[18px] ${secondaryTextClassName}`}>
                    {`${Number(reRegistration.month.slice(5))}월 재등록률 · 시설 회원권 ${formatReRegistration(reRegistration.membership)} · PT ${formatReRegistration(reRegistration.pt)}`}
                </p>
            )}
        </>
    );
}
