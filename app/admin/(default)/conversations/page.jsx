'use client';

import {Suspense} from "react";
import {useRouter} from "next/navigation";
import {useQueries, useQuery} from "@tanstack/react-query";
import {AdminFilterSelect} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminToolSelect from "@/components/admin/AdminToolSelect";
import {
    AdminCard,
    AdminCaseTable,
    AdminNote,
    accentTextClassName,
    caseCancelButtonClassName,
    casePrimaryButtonClassName,
} from "@/components/admin/AdminCaseParts";
import {getConversationRow} from "@/components/admin/adminReports";
import {adminAssigneeFilter, adminCenterFilter} from "@/components/admin/adminFilters";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import {ConversationReportStatus} from "@/enums/statuses";
import {AdminAccessTarget, ConversationType, FormatConversationType} from "@/enums/types";
import useAdminQuery from "@/hooks/useAdminQuery";
import axiosInstance from "@/lib/util/axiosInstance";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatListCountLabel, toSelectOptions} from "@/lib/util/utils";

const url = '/api/admin/conversations';

const filters = [
    {key: 'type', label: '대화 종류', allLabel: '대화 종류 전체', options: toSelectOptions(Object.values(ConversationType), FormatConversationType)},
    adminCenterFilter,
    adminAssigneeFilter,
];

const sorts = [
    {value: '', label: '시작일 ↓'},
    {value: 'created_at:asc', label: '시작일 ↑'},
];

// '조사 중'(처리 전 + 담당자 있음)은 서버에서 거를 수 없어 누를 수 없다
const tabs = [
    {label: '전체', report_status: '', assignee: ''},
    {label: '확인 대기', report_status: ConversationReportStatus.PENDING, assignee: 'unassigned'},
    {label: '조사 중', isDisabled: true},
    {label: '조치 완료', report_status: ConversationReportStatus.HANDLED, assignee: ''},
];

function ConversationIndex() {
    const router = useRouter();
    const {form, setForm, search, onWordChange, searchTerm, listQuery, isPageOutOfRange, rows} = useAdminQuery(url, {
        order_by: '', order_direction: '', type: '', center_id: '', report_status: '', assignee: '',
    });
    const isLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;

    // ponytail: 유형과 최초 확인 기한은 목록 응답에 없어 신고가 있는 줄마다 상세를 받는다 (한 쪽 10건). 목록 응답에 들어가면 지운다
    const reportsById = new Map(useQueries({
        queries: rows.filter(row => row.report_count > 0).map(row => ({
            queryKey: [url, 'detail', String(row.id)],
            queryFn: async () => (await axiosInstance.get(`${url}/${row.id}`)).data.data,
        })),
    }).filter(query => query.data).map(query => [query.data.id, query.data.reports]));

    const requestsQuery = useQuery({
        queryKey: ['/api/admin/access-requests', 'conversations'],
        queryFn: async () => (await axiosInstance.get('/api/admin/access-requests', {params: {target_type: AdminAccessTarget.CONVERSATION, per_page: 100}})).data.data,
    });

    const tableRows = rows.map(row => getConversationRow(row, reportsById.get(row.id), requestsQuery.data));

    const columns = [
        {key: 'kind', label: '분류', render: row => <span className={row.isUrgent ? accentTextClassName : ''}>{row.kind}</span>},
        {key: 'number', label: '사건번호', render: row => row.number},
        {key: 'reason', label: '유형', render: row => row.reason},
        {key: 'due', label: '최초 확인 기한', render: row => row.due},
        {key: 'remaining', label: '남은 시간', render: row => <span className={row.isHurry ? accentTextClassName : ''}>{row.remaining}</span>},
        {key: 'status', label: '진행 상태', render: row => row.status},
        {key: 'original', label: '원문 열람', render: row => row.original},
    ];

    return (
        <>
            <AdminPageHeader title="신고 관리" description="긴급 신고를 우선 확인해요. 일반 신고는 영업일 기준 24시간 안에 최초 확인하고, 조치 결과는 따로 안내해요."/>
            <AdminCard title={<span className="sr-only">신고 목록</span>} className="mt-[7px] min-h-[698px] pt-[28px]!">
                <div role="tablist" aria-label="진행 상태" className="flex gap-[12px]">
                    {tabs.map(tab => {
                        const isSelected = !tab.isDisabled && form.report_status === tab.report_status && (tab.report_status !== ConversationReportStatus.PENDING || form.assignee === tab.assignee);
                        return (
                            <button key={tab.label} type="button" role="tab" aria-selected={isSelected} disabled={tab.isDisabled} onClick={() => setForm({report_status: tab.report_status, assignee: tab.assignee, page: 1})} className={`min-w-[114px] ${isSelected ? casePrimaryButtonClassName : caseCancelButtonClassName} h-[40px]!`}>
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-[14px] flex flex-wrap items-center gap-[6px]">
                    {filters.map(filter => <AdminFilterSelect key={filter.key} filter={filter} value={form[filter.key]} onChange={value => setForm({[filter.key]: value, page: 1})}/>)}
                    <OwnerSearchForm label="정확한 회원 이름, 트레이너 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH}/>
                    <AdminToolSelect
                        label="정렬"
                        value={form.order_by ? `${form.order_by}:${form.order_direction}` : ''}
                        onChange={value => {
                            const [orderBy = '', orderDirection = ''] = value.split(':');
                            setForm({order_by: orderBy, order_direction: orderDirection, page: 1});
                        }}
                        options={sorts}
                    />
                </div>

                <div className="mt-[24px]">
                    <AdminCaseTable label="신고 목록" columns={columns} rows={tableRows} isLoading={isLoading} emptyText={listQuery.isError ? '목록을 불러오지 못했어요.' : '해당하는 신고가 없어요.'} rowClassName="h-[71px]" onSelect={id => router.push(`/admin/conversations/${id}`)}/>
                </div>
                <AdminNote className="mt-[30px]">최초 확인 기한은 신고 내용을 담당자가 처음 확인하는 시점까지예요. 조치 완료 시간과 다를 수 있어요.</AdminNote>
                <OwnerListFooter
                    countLabel={listQuery.isSuccess && !isLoading ? formatListCountLabel(listQuery.data.meta, '건') : null}
                    page={form.page}
                    lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1}
                    onChangePage={page => setForm({page})}
                    className="pt-[16px]"
                    countClassName="mt-[5px]"
                />
            </AdminCard>
        </>
    );
}

export default function Page() {
    return (
        <Suspense>
            <ConversationIndex/>
        </Suspense>
    );
}
