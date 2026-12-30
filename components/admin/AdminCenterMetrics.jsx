'use client';

import {useQuery} from "@tanstack/react-query";
import {cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import axiosInstance from "@/lib/util/axiosInstance";
import {formatNumber} from "@/lib/util/utils";

// 본사 대시보드의 지점별 지표와 미처리 업무. 개인정보와 금액은 받지 않고 집계만 보여준다
// ponytail: 지점 100곳까지만 보여준다. 넘으면 페이지 이동을 붙인다
const columns = [
    ['urgent_report_count', '긴급 신고'],
    ['unhandled_report_count', '미처리 신고'],
    ['unassigned_inquiry_count', '미배정 문의'],
    ['member_count', '회원'],
    ['check_in_count_30d', '출석 (30일)'],
    ['lesson_count_30d', '수업 (30일)'],
];

// 요약 카드(긴급 신고)와 표가 같이 쓴다. 서버에 아직 없으면 값이 없다
export const useCenterMetrics = (isEnabled = true) => useQuery({
    queryKey: ['admin', 'center-metrics'],
    queryFn: () => axiosInstance.get('/api/admin/center-metrics', {params: {per_page: 100}, skipAlert: true, skipErrorPage: true}).then(response => response.data.data),
    enabled: isEnabled,
});

export default function AdminCenterMetrics() {
    const {data: centers} = useCenterMetrics();

    if (!centers?.length) return null;

    return (
        <section className="min-w-0 min-[1440px]:flex-1">
            <h2 className={`mb-[10px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>지점별 지표</h2>
            <div className={`overflow-x-auto px-[20px] py-[8px] ${cardClassName}`}>
                <table className={`w-full text-left text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] whitespace-nowrap ${primaryTextClassName}`}>
                    <thead className={secondaryTextClassName}>
                        <tr>
                            <th className="py-[10px] pr-[16px]">지점</th>
                            {columns.map(([key, label]) => <th key={key} className="py-[10px] pr-[16px] text-right">{label}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {centers.map(center => (
                            <tr key={center.center_id}>
                                <td className="py-[10px] pr-[16px] font-semibold">{center.name}</td>
                                {columns.map(([key]) => <td key={key} className="py-[10px] pr-[16px] text-right">{formatNumber(center[key])}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
