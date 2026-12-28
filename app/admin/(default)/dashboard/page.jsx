'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import AdminCenterMetrics from "@/components/admin/AdminCenterMetrics";
import {canOpenAdminPath} from "@/components/admin/adminRoles";
import {cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AccountStatus, ConversationReportStatus, InquiryStatus} from "@/enums/statuses";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {formatNumber} from "@/lib/util/utils";

// 관리자 대시보드. 따로 집계 API 를 두지 않고 각 목록 API 의 전체 건수를 보여준다. 역할이 열 수 없는 화면의 칸은 그리지 않는다
const sections = [
    {title: '처리할 일', items: [
        {label: '답변 대기 문의', href: '/admin/inquiries', countUrl: `/api/admin/inquiries?status=${InquiryStatus.PENDING}`},
        {label: '처리 대기 신고', href: '/admin/conversations', countUrl: `/api/admin/conversations?report_status=${ConversationReportStatus.PENDING}`},
        {label: '인증 대기 자격증', href: '/admin/trainer-certificates', countUrl: '/api/admin/trainer-certificates?is_verified=0'},
    ]},
    {title: '서비스 현황', items: [
        {label: '회원', href: '/admin/users', countUrl: `/api/admin/users?status=${AccountStatus.ACTIVE}`},
        {label: '트레이너', href: '/admin/trainers', countUrl: `/api/admin/trainers?status=${AccountStatus.ACTIVE}`},
        {label: '대표', href: '/admin/owners', countUrl: '/api/admin/owners'},
        {label: '센터', href: '/admin/centers', countUrl: '/api/admin/centers'},
    ]},
    {title: '결제', items: [
        {label: '이용요금 결제 내역', href: '/admin/subscription-payments', countUrl: '/api/admin/subscription-payments'},
        {label: '센터 결제 내역', href: '/admin/payments', countUrl: '/api/admin/payments'},
    ]},
];

function DashboardCount({label, href, countUrl}) {
    const {data: total, isError} = useQuery({
        queryKey: ['admin', 'dashboard', countUrl],
        queryFn: () => axiosInstance.get(countUrl, {params: {per_page: 1}}).then(response => response.data.meta.total),
    });

    return (
        <Link href={href} className={`flex flex-col gap-[8px] px-[20px] py-[18px] ${cardClassName}`}>
            <span className={`text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold ${secondaryTextClassName}`}>{label}</span>
            {total === undefined && !isError
                ? <Skeleton className="h-[32px] w-[72px] rounded-[6px]"/>
                : <span className={`text-[24px] leading-[32px] font-extrabold ${primaryTextClassName}`}>{isError ? '-' : formatNumber(total)}</span>}
        </Link>
    );
}

export default function Page() {
    const {data: admin} = useAdminMe();
    if (admin === undefined) return null;

    return (
        <div className="flex flex-col gap-[24px]">
            {sections.map(section => ({...section, items: section.items.filter(item => canOpenAdminPath(admin.role, item.href))}))
                .filter(section => section.items.length > 0)
                .map(section => (
                    <section key={section.title}>
                        <h2 className={`mb-[10px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>{section.title}</h2>
                        <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
                            {section.items.map(item => <DashboardCount key={item.href} {...item}/>)}
                        </div>
                    </section>
                ))}
            {canOpenAdminPath(admin.role, '/admin/centers') && <AdminCenterMetrics/>}
        </div>
    );
}
