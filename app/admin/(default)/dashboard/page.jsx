'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import AdminCenterMetrics, {useCenterMetrics} from "@/components/admin/AdminCenterMetrics";
import {canOpenAdminPath} from "@/components/admin/adminRoles";
import {cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AccountStatus, ConversationReportStatus, InquiryStatus} from "@/enums/statuses";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {formatNumber} from "@/lib/util/utils";

// 관리자 대시보드. 따로 집계 API 를 두지 않고 각 목록 API 의 전체 건수를 보여준다. 역할이 열 수 없는 화면의 칸은 그리지 않는다
// 배치는 Figma 본사 대시보드 (2186:52372): 요약 카드, 왼쪽 지점별 현황, 오른쪽 처리할 일. 시안의 첫 실행, 대표자 변경, 위탁계약은 서버에 없다
const summaryItems = [
    {label: '센터', href: '/admin/centers', countUrl: '/api/admin/centers'},
    {label: '미배정 문의', href: '/admin/inquiries', countUrl: `/api/admin/inquiries?status=${InquiryStatus.PENDING}&assignee=unassigned`},
];

const todoItems = [
    {label: '처리 대기 신고', href: '/admin/conversations', countUrl: `/api/admin/conversations?report_status=${ConversationReportStatus.PENDING}`},
    {label: '답변 대기 문의', href: '/admin/inquiries', countUrl: `/api/admin/inquiries?status=${InquiryStatus.PENDING}`},
    {label: '인증 대기 자격증', href: '/admin/trainer-certificates', countUrl: '/api/admin/trainer-certificates?is_verified=0'},
];

const sections = [
    {title: '서비스 현황', items: [
        {label: '회원', href: '/admin/users', countUrl: `/api/admin/users?status=${AccountStatus.ACTIVE}`},
        {label: '트레이너', href: '/admin/trainers', countUrl: `/api/admin/trainers?status=${AccountStatus.ACTIVE}`},
        {label: '대표', href: '/admin/owners', countUrl: '/api/admin/owners'},
    ]},
    {title: '결제', items: [
        {label: '이용요금 결제 내역', href: '/admin/subscription-payments', countUrl: '/api/admin/subscription-payments'},
        {label: '센터 결제 내역', href: '/admin/payments', countUrl: '/api/admin/payments'},
    ]},
];

const labelClassName = `text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold ${secondaryTextClassName}`;
const numberClassName = `text-[24px] leading-[32px] font-extrabold ${primaryTextClassName}`;
const headingClassName = `mb-[10px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`;

function SummaryCard({label, href, children}) {
    return (
        <Link href={href} className={`flex flex-col gap-[8px] px-[20px] py-[18px] ${cardClassName}`}>
            <span className={labelClassName}>{label}</span>
            {children}
        </Link>
    );
}

// isRow: 처리할 일 목록의 한 줄
function DashboardCount({label, href, countUrl, isRow = false}) {
    const {data: total, isError} = useQuery({
        queryKey: ['admin', 'dashboard', countUrl],
        queryFn: () => axiosInstance.get(countUrl, {params: {per_page: 1}}).then(response => response.data.meta.total),
    });
    const value = total === undefined && !isError
        ? <Skeleton className="h-[32px] w-[72px] rounded-[6px]"/>
        : <span className={numberClassName}>{isError ? '-' : formatNumber(total)}</span>;

    if (!isRow) return <SummaryCard label={label} href={href}>{value}</SummaryCard>;

    return (
        <Link href={href} className="flex items-center justify-between gap-[12px] border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[12px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
            <span className={labelClassName}>{label}</span>
            {value}
        </Link>
    );
}

export default function Page() {
    const {data: admin} = useAdminMe();
    const canOpen = item => admin !== undefined && canOpenAdminPath(admin.role, item.href);
    const canSeeCenters = canOpen({href: '/admin/centers'});
    const {data: centers} = useCenterMetrics(canSeeCenters);
    if (admin === undefined) return null;

    const todos = todoItems.filter(canOpen);

    return (
        <div className="flex flex-col gap-[24px]">
            <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
                {summaryItems.filter(canOpen).map(item => <DashboardCount key={item.label} {...item}/>)}
                {centers !== undefined && canOpen({href: '/admin/conversations'}) && (
                    <SummaryCard label="긴급 신고" href="/admin/conversations">
                        <span className={numberClassName}>{formatNumber(centers.reduce((sum, center) => sum + center.urgent_report_count, 0))}</span>
                    </SummaryCard>
                )}
            </div>
            {/* 표가 잘리지 않게 시안 폭(1441px)부터 옆에 놓는다 */}
            <div className="flex flex-col gap-[16px] min-[1440px]:flex-row min-[1440px]:items-start">
                {canSeeCenters && <AdminCenterMetrics/>}
                {todos.length > 0 && (
                    <section className="min-w-0 min-[1440px]:w-[300px] min-[1440px]:flex-none">
                        <h2 className={headingClassName}>처리할 일</h2>
                        <div className={`px-[20px] py-[4px] ${cardClassName}`}>
                            {todos.map(item => <DashboardCount key={item.label} {...item} isRow/>)}
                        </div>
                    </section>
                )}
            </div>
            {sections.map(section => ({...section, items: section.items.filter(canOpen)}))
                .filter(section => section.items.length > 0)
                .map(section => (
                    <section key={section.title}>
                        <h2 className={headingClassName}>{section.title}</h2>
                        <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
                            {section.items.map(item => <DashboardCount key={item.label} {...item}/>)}
                        </div>
                    </section>
                ))}
        </div>
    );
}
