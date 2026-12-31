'use client';

import {useState} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import AdminCenterMetrics from "@/components/admin/AdminCenterMetrics";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminToolSelect from "@/components/admin/AdminToolSelect";
import {adminToolSelectClassName} from "@/components/admin/adminClassNames";
import {canOpenAdminPath} from "@/components/admin/adminRoles";
import {getSubscriptionBadge} from "@/components/owner/ownerBilling";
import {borderColorClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AccountStatus, ConversationReportStatus, InquiryStatus} from "@/enums/statuses";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {formatKoreanDate, formatNumber} from "@/lib/util/utils";

// 관리자 대시보드 (Figma 본사 대시보드 2186:52372). 서버에 없는 값(지점별 첫 실행과 가입, 대표자 변경)은 '-' 로 둔다
const PAGE_SIZE = 5;

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const cardTitleClassName = `text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold tracking-[-0.015em] ${primaryTextClassName}`;
const accentTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[#ff8075]';

const silentConfig = {skipAlert: true, skipErrorPage: true};

const paymentCounts = [
    {label: '이용요금 결제 내역', unit: '건', href: '/admin/subscription-payments', url: '/api/admin/subscription-payments'},
    {label: '센터 결제 내역', unit: '건', href: '/admin/payments', url: '/api/admin/payments'},
];

// 시안에 없는 건수. 있던 기능이라 아래에 남긴다
const extraCounts = [
    {label: '답변 대기 문의', unit: '건', href: '/admin/inquiries', query: `?status=${InquiryStatus.PENDING}`, url: `/api/admin/inquiries?status=${InquiryStatus.PENDING}`},
    {label: '처리 대기 신고', unit: '건', href: '/admin/conversations', query: `?report_status=${ConversationReportStatus.PENDING}`, url: `/api/admin/conversations?report_status=${ConversationReportStatus.PENDING}`},
    {label: '인증 대기 자격증', unit: '건', href: '/admin/trainer-certificates', query: '?is_verified=0', url: '/api/admin/trainer-certificates?is_verified=0'},
    {label: '회원', unit: '명', href: '/admin/users', url: `/api/admin/users?status=${AccountStatus.ACTIVE}`},
    {label: '트레이너', unit: '명', href: '/admin/trainers', url: `/api/admin/trainers?status=${AccountStatus.ACTIVE}`},
    {label: '대표', unit: '명', href: '/admin/owners', url: '/api/admin/owners'},
    {label: '센터', unit: '곳', href: '/admin/centers', url: '/api/admin/centers'},
    ...paymentCounts,
];

// 센터 목록, 지점 지표(Spring 서버에만 있다), 앱 이용 현황. 실패한 것은 값이 비고 화면은 그대로 그린다
// 지점이 많아도 합계가 어긋나지 않게 끝 쪽까지 받는다
const useAdminList = (url, params) => useQuery({
    queryKey: ['admin', 'dashboard', url],
    queryFn: () => fetchAllAdminPages(url, {params, ...silentConfig}),
});

const formatCount = value => (value === undefined ? '-' : formatNumber(value));

function SummaryCard({label, value, unit, href, isAccent = false}) {
    const content = (
        <>
            <span className={`font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`mt-[12px] text-[28px] leading-[36px] font-bold tracking-[-0.015em] ${isAccent ? accentTextClassName : primaryTextClassName}`}>{value}{unit}</span>
        </>
    );
    const className = `flex h-[137px] flex-col px-[21px] pt-[19px] ${cardClassName}`;

    return href ? <Link href={href} className={className}>{content}</Link> : <div className={className}>{content}</div>;
}

// 서버에 없는 일(대표자 변경)은 href 없이 흐리게 둔다
function TodoRow({title, description, badge, href, isUrgent = false}) {
    const content = (
        <>
            <span className="flex min-w-0 flex-col gap-[4px]">
                <span className={`text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-bold ${primaryTextClassName}`}>{title}</span>
                <span className={`${bodySmallClassName} ${secondaryTextClassName}`}>{description}</span>
            </span>
            <span className="flex flex-none items-center gap-[24px]">
                <span className="flex w-[70px]"><span className={`rounded-[8px] px-[9px] py-[5px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-bold ${isUrgent
                    ? `bg-[var(--prot-color-surface-brand-subtle)] ${accentTextClassName} dark:bg-[var(--prot-dark-brand-tint)]`
                    : `bg-[var(--prot-color-supporting-f7f7f7)] ${secondaryTextClassName} dark:bg-[var(--prot-dark-admin-fill)]`}`}>
                    {badge}
                </span></span>
                <AdminNavIcon name="chevronRight" className={`size-[20px] ${secondaryTextClassName}`}/>
            </span>
        </>
    );
    const className = `flex h-[100px] items-center justify-between gap-[12px] border-b last:border-b-0 ${borderColorClassName}`;

    return href ? <Link href={href} className={className}>{content}</Link> : <div aria-disabled="true" className={`opacity-50 ${className}`}>{content}</div>;
}

function CenterTable({rows, isLoading, isError}) {
    const [page, setPage] = useState(1);
    const lastPage = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pageButtonClassName = `flex size-[28px] cursor-pointer items-center justify-center disabled:invisible ${secondaryTextClassName}`;

    return (
        <>
            <table className={`mt-[34px] w-full table-fixed text-center whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>
                <thead className={secondaryTextClassName}>
                    <tr className="h-[44px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-admin-fill)]">
                        {['지점', '첫 실행', '가입', '연동', '상태'].map((label, index) => (
                            <th key={label} scope="col" style={{width: ['24%', '19%', '17%', '19%', '21%'][index]}} className={`font-bold ${index === 0 ? 'rounded-l-[10px]' : ''} ${index === 4 ? 'rounded-r-[10px]' : ''}`}>{label}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {isLoading && Array.from({length: PAGE_SIZE}, (_, index) => (
                        <tr key={index} className={`h-[57px] border-b ${borderColorClassName}`}>
                            <td colSpan={5}><Skeleton className="h-[14px] w-full rounded-[4px]"/></td>
                        </tr>
                    ))}
                    {pageRows.map(row => (
                        <tr key={row.id} className={`h-[57px] border-b ${borderColorClassName}`}>
                            <th scope="row" className="truncate px-[4px] font-bold">
                                <Link href={`/admin/center-app-stats?word=${encodeURIComponent(row.code)}`}>{row.name}</Link>
                            </th>
                            <td>-</td>
                            <td>-</td>
                            <td>{formatCount(row.linkedCount)}</td>
                            <td className="truncate px-[4px]">{row.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {!isLoading && rows.length === 0 && <p className={`py-[40px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>{isError ? '목록을 불러오지 못했어요.' : '지점이 없어요.'}</p>}
            {rows.length > 0 && (
                <div className={`mt-[30px] flex items-center justify-center gap-[32px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                    <button type="button" aria-label="이전 지점 쪽" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className={`${pageButtonClassName} disabled:hidden`}>
                        <AdminNavIcon name="chevronLeft" className="size-[16px]"/>
                    </button>
                    <span>{currentPage}<span className="px-[8px]">/</span>{lastPage}</span>
                    <button type="button" aria-label="다음 지점 쪽" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)} className={pageButtonClassName}>
                        <AdminNavIcon name="chevronRight" className="size-[16px]"/>
                    </button>
                </div>
            )}
        </>
    );
}

function OperationDashboard({role}) {
    const [centerId, setCenterId] = useState('');
    const centersQuery = useAdminList('/api/admin/centers');
    const metrics = useAdminList('/api/admin/center-metrics').data;
    const stats = useAdminList('/api/admin/center-app-stats', {period: 30}).data;
    // 첫 실행은 어느 센터에서 왔는지 알 수 없어 전체 지점에서만 센다
    const installSummary = useQuery({
        queryKey: ['admin', 'dashboard', 'install-summary'],
        queryFn: async () => (await axiosInstance.get('/api/admin/center-app-stats/summary', {params: {period: 7}, ...silentConfig})).data.data.app_install,
    }).data;

    const centers = centersQuery.data ?? [];
    const metricById = new Map(metrics?.map(metric => [metric.center_id, metric]));
    const linkedById = new Map(stats?.map(stat => [stat.id, stat.linked_member_count]));
    const isAll = centerId === '';

    // 긴급 신고가 있는 지점을 먼저 보여준다
    const shownCenters = centers.filter(center => isAll || String(center.id) === centerId);
    const rows = shownCenters
        .map(center => ({
            id: center.id,
            name: center.name,
            code: center.code,
            linkedCount: linkedById.get(center.id),
            status: center.subscription.is_exempt === 1 ? '무상 이용' : getSubscriptionBadge(center.subscription).label,
            urgentCount: metricById.get(center.id)?.urgent_report_count ?? 0,
        }))
        .sort((a, b) => b.urgentCount - a.urgentCount);

    const sumMetric = key => metrics?.filter(metric => isAll || String(metric.center_id) === centerId).reduce((sum, metric) => sum + metric[key], 0);
    const urgentCount = sumMetric('urgent_report_count');
    const otherReportCount = sumMetric('unhandled_report_count') - urgentCount;
    const pendingAgreements = useQuery({
        queryKey: ['/api/admin/processing-agreements'],
        queryFn: () => axiosInstance.get('/api/admin/processing-agreements', silentConfig).then(response => response.data.data),
        enabled: canOpenAdminPath(role, '/admin/contracts'),
        retry: false,
    }).data;
    const pendingAgreementCount = pendingAgreements?.filter(center => isAll || String(center.id) === centerId).length;
    const contractsHref = pendingAgreements === undefined ? undefined : isAll ? '/admin/contracts' : `/admin/contracts?center=${centerId}`;
    // 삭제한 지점에 남은 문의도 눌러서 가는 목록과 같게 세도록 목록의 전체 건수를 쓴다
    const unassignedCount = useQuery({
        queryKey: ['admin', 'dashboard', 'unassigned-inquiries', centerId],
        queryFn: async () => (await axiosInstance.get('/api/admin/inquiries', {params: {status: 'PENDING', assignee: 'unassigned', per_page: 1, ...(isAll ? {} : {center_id: centerId})}, ...silentConfig})).data.meta.total,
        placeholderData: undefined,
    }).data;
    // 이용이 끝났거나 도입 대기인 지점은 운영 지점으로 세지 않는다
    const centerCount = centersQuery.data && shownCenters.filter(center => center.is_usable === 1).length;

    // 고른 지점이 이동한 화면에도 이어지게 주소에 싣는다
    const withFilters = (path, filters) => `${path}?${new URLSearchParams({...filters, ...(isAll ? {} : {center_id: centerId})})}`;
    const reportsHref = withFilters('/admin/conversations', {report_status: 'PENDING'});
    const inquiriesHref = withFilters('/admin/inquiries', {status: 'PENDING', assignee: 'unassigned'});

    return (
        <>
            <AdminPageHeader title="운영 현황" description={<>{formatKoreanDate(new Date())}<span className="px-[12px]">/</span>접근 권한이 있는 지점만 집계합니다.</>}>
                <div className="mt-[4px] mr-[4px] flex">
                    <AdminToolSelect
                        label="지점"
                        value={centerId}
                        onChange={setCenterId}
                        options={[{value: '', label: '전체 지점'}, ...centers.map(center => ({value: String(center.id), label: center.name}))]}
                        className={`${adminToolSelectClassName} h-[40px]! min-w-[176px] justify-center rounded-[12px]! px-[36px]!`}
                        chevronClassName="right-[19px] size-[18px]"
                    />
                </div>
            </AdminPageHeader>

            <div className="grid grid-cols-4 gap-[19px]">
                <SummaryCard label="운영 지점" value={formatCount(centerCount)} unit="곳" href="/admin/centers"/>
                <SummaryCard label="오늘 첫 실행" value={formatCount(isAll ? installSummary?.today_count : undefined)} unit="건" href="/admin/center-app-stats"/>
                <SummaryCard label="미배정 문의" value={formatCount(unassignedCount)} unit="건" href={inquiriesHref}/>
                <SummaryCard label="긴급 신고" value={formatCount(urgentCount)} unit="건" href={reportsHref} isAccent/>
            </div>

            <div className="mt-[28px] grid gap-[24px] min-[1200px]:grid-cols-[minmax(0,656fr)_minmax(0,465fr)]">
                <section className={`min-h-[540px] min-w-0 p-[24px] ${cardClassName}`}>
                    <h2 className={cardTitleClassName}>지점별 현황</h2>
                    <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>지점을 선택하면 해당 센터의 유입 통계를 볼 수 있어요.</p>
                    <CenterTable key={centerId} rows={rows} isLoading={centersQuery.isLoading} isError={centersQuery.isError}/>
                </section>
                <section className={`min-w-0 p-[24px] ${cardClassName}`}>
                    <h2 className={cardTitleClassName}>처리할 일</h2>
                    <p className={`mt-[8px] mb-[14px] ${bodySmallClassName} ${secondaryTextClassName}`}>긴급 신고부터 확인하세요.</p>
                    <TodoRow title="긴급 신고" description={`대화 신고 ${formatCount(urgentCount)}건${otherReportCount > 0 ? ` · 일반 ${otherReportCount}건` : ''}`} badge="긴급" href={reportsHref} isUrgent/>
                    <TodoRow title="문의 배정" description={`담당자 미지정 ${formatCount(unassignedCount)}건`} badge="배정 전" href={inquiriesHref}/>
                    <TodoRow title="대표자 변경" description="사업자 변경 -건" badge="승인 대기"/>
                    <TodoRow title="위탁계약" description={`합의 대기 ${formatCount(pendingAgreementCount)}곳`} badge="합의 대기" href={contractsHref}/>
                </section>
            </div>

            {/* 시안에 없는 지점별 지표와 건수. 있던 기능이라 아래에 남긴다 */}
            <div className="mt-[32px] flex flex-col gap-[24px]">
                <AdminCenterMetrics/>
                {!isAll && <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>아래 건수는 전체 지점 기준이에요.</p>}
                <div className="grid grid-cols-4 gap-[19px]">
                    {extraCounts.filter(item => canOpenAdminPath(role, item.href)).map(item => <CountCard key={item.href} {...item}/>)}
                </div>
            </div>
        </>
    );
}

// 정산 담당자는 지점, 문의, 신고 화면을 열 수 없어 결제 건수만 보여준다
function CountCard({label, unit, href, url, query = ''}) {
    const total = useQuery({
        // 위 목록 조회(useAdminList)와 주소가 같아도 값 모양이 달라 키를 나눈다
        queryKey: ['admin', 'dashboard', 'count', url],
        queryFn: async () => (await axiosInstance.get(url, {params: {per_page: 1}, ...silentConfig})).data.meta.total,
    }).data;

    return <SummaryCard label={label} value={formatCount(total)} unit={unit} href={`${href}${query}`}/>;
}

export default function Page() {
    const {data: admin} = useAdminMe();
    if (admin === undefined) return null;

    if (canOpenAdminPath(admin.role, '/admin/centers')) return <OperationDashboard role={admin.role}/>;

    return (
        <>
            <AdminPageHeader title="운영 현황" description={formatKoreanDate(new Date())}/>
            <div className="grid grid-cols-4 gap-[19px]">
                {paymentCounts.map(item => <CountCard key={item.href} {...item}/>)}
            </div>
        </>
    );
}
