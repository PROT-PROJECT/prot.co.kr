'use client';

import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import useOwnerNoticeSummaryQuery from "@/hooks/useOwnerNoticeSummaryQuery";
import {formatChangeRate, formatNumber, getChangeRate} from "@/lib/util/utils";

// 공지·이벤트 목록(1:13819) 위쪽 숫자 카드 4개. GET /api/owner/notices/summary (13 화면별 API 116)
// 전체 게시글 total_count 와 '+N 이번달'(this_month_count), 게시 중 published_count, 예약 발행 scheduled_count,
// 이번달 조회수 this_month_view_count 와 '전월 대비 +18%'(지난달 조회수 last_month_view_count 로 낸 증감률, 서버가 두 값을 주고 프론트가 계산한다)
//   지난달 조회수가 0 이라 증감률을 낼 수 없으면 '지난달 기록 없음' 으로 쓴다 (대시보드 KPI 와 같은 문구. 이대로 정했다, 사용자 지시 12-01, 확정된 것 대표연동-12 일부)
// Figma 카드는 1.433배로 그려져 있지만 같은 부품이라 대표 웹 숫자 카드(OwnerMetricCard)로 그린다
// 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 숫자 자리를 비운다

// 이번달 조회수 아래 줄. 지난달 조회 기록이 없을 때의 문구는 Figma 에 없다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-12 일부)
const getViewChangeNote = (summary) => {
    const rate = getChangeRate(summary.this_month_view_count, summary.last_month_view_count);
    if (rate !== null) return `전월 대비 ${formatChangeRate(rate)}`;

    return '지난달 기록 없음';
};

const metricItems = [
    {key: 'total', label: '전체 게시글', getValue: summary => `${formatNumber(summary.total_count)}건`, getNote: summary => `+${formatNumber(summary.this_month_count)} 이번달`},
    {key: 'published', label: '게시 중', getValue: summary => `${formatNumber(summary.published_count)}건`, getNote: () => '회원 앱 노출'},
    {key: 'scheduled', label: '예약 발행', getValue: summary => `${formatNumber(summary.scheduled_count)}건`, getNote: () => '발행 대기'},
    {key: 'views', label: '이번달 조회수', getValue: summary => formatNumber(summary.this_month_view_count), getNote: getViewChangeNote},
];

export default function NoticeMetricCards() {
    const {data: summary, isLoading} = useOwnerNoticeSummaryQuery();

    return (
        // Figma 는 왼쪽 27.7px, 오른쪽 28.27px 여백으로 그렸다
        <ul className="mt-[16.32px] mr-[0.27px] -ml-[0.3px] grid grid-cols-4 gap-[14px]">
            {metricItems.map(item => (
                <OwnerMetricCard
                    key={item.key}
                    isLoading={isLoading}
                    metric={{label: item.label, value: summary === undefined ? '' : item.getValue(summary), note: summary === undefined ? '' : item.getNote(summary)}}
                />
            ))}
        </ul>
    );
}
