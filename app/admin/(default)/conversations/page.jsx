'use client';

import {Suspense} from "react";
import {useRouter} from "next/navigation";
import {useQueries, useQuery} from "@tanstack/react-query";
import {AdminFilterSelect, fetchAllAdminPages} from "@/components/admin/AdminIndex";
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
import {getConversationRow, silentRequestConfig, useConversationAccessRequests} from "@/components/admin/adminReports";
import {adminAssigneeFilter, adminCenterFilter} from "@/components/admin/adminFilters";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import {ConversationReportStatus} from "@/enums/statuses";
import {ConversationType, FormatConversationType} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import useQueryForm from "@/hooks/useQueryForm";
import axiosInstance from "@/lib/util/axiosInstance";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatListCountLabel, toSelectOptions} from "@/lib/util/utils";

const url = '/api/admin/conversations';
const PAGE_SIZE = 10;

const filters = [
    {key: 'type', label: '대화 종류', allLabel: '대화 종류 전체', options: toSelectOptions(Object.values(ConversationType), FormatConversationType)},
    adminCenterFilter,
    adminAssigneeFilter,
];

const sorts = [
    {value: '', label: '시작일 ↓'},
    {value: 'created_at:asc', label: '시작일 ↑'},
];

// '확인 대기', '조사 중' 은 처리 전 신고를 담당자 유무로 가른 것이라 서버 값이 아니다
const tabs = [
    {label: '전체', value: ''},
    {label: '확인 대기', value: 'WAITING'},
    {label: '조사 중', value: 'INVESTIGATING'},
    {label: '조치 완료', value: ConversationReportStatus.HANDLED},
];

const stageFilters = {
    WAITING: conversation => conversation.assigned_admin === null,
    INVESTIGATING: conversation => conversation.assigned_admin !== null,
};

// 서버는 '신고가 있는 대화' 만 달라고 할 수 없어 처리 전, 처리 완료를 끝 쪽까지 받아 이어 붙인다 (처리 전이 앞)
// ponytail: 신고가 수천 건이 되면 서버에 조건을 만들어 쪽 나눠 받는다
const fetchReported = async ({report_status: stage, ...filters}) => {
    let statuses = [ConversationReportStatus.PENDING, ConversationReportStatus.HANDLED];
    if (stage === ConversationReportStatus.HANDLED) statuses = [ConversationReportStatus.HANDLED];
    else if (stage !== '') statuses = [ConversationReportStatus.PENDING];

    const lists = await Promise.all(statuses.map(status => fetchAllAdminPages(url, {params: {...filters, report_status: status}})));
    const items = lists.flat();
    return stageFilters[stage] ? items.filter(stageFilters[stage]) : items;
};

function ConversationIndex() {
    const router = useRouter();
    const {form, setForm, search, onWordChange, searchTerm} = useQueryForm({
        page: 1, order_by: '', order_direction: '', type: '', center_id: '', report_status: '', assignee: '',
    });
    const {page, ...filterForm} = form;
    const listQuery = useQuery({queryKey: [url, 'reported', filterForm], queryFn: () => fetchReported(filterForm)});
    const isLoading = listQuery.isLoading || listQuery.isPlaceholderData;

    const items = listQuery.data ?? [];
    const lastPage = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const rows = isLoading ? [] : items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const countMeta = {total: items.length, from: (currentPage - 1) * PAGE_SIZE + 1, to: (currentPage - 1) * PAGE_SIZE + rows.length};

    // ponytail: 유형과 최초 확인 기한은 목록 응답에 없어 줄마다 상세를 받는다 (한 쪽 10건). 목록 응답에 들어가면 지운다
    const reportsById = new Map(useQueries({
        queries: rows.map(row => ({
            // 상세 화면과 다른 키로 받는다. 목록이 받은 값은 최초 확인으로 남지 않는다
            queryKey: [url, 'summary', String(row.id)],
            queryFn: async () => (await axiosInstance.get(`${url}/${row.id}`, silentRequestConfig)).data.data,
        })),
    }).filter(query => query.data).map(query => [query.data.id, query.data.reports]));

    const requestsQuery = useConversationAccessRequests();
    const {data: me} = useAdminMe();

    const tableRows = rows.map(row => getConversationRow(row, reportsById.get(row.id), requestsQuery.data, me));

    const columns = [
        {key: 'kind', label: '분류', width: '9%', render: row => <span className={row.isUrgent ? accentTextClassName : ''}>{row.kind}</span>},
        {key: 'number', label: '사건번호', width: '13%', render: row => row.number},
        {key: 'reason', label: '유형', width: '18%', render: row => row.reason},
        {key: 'due', label: '최초 확인 기한', width: '17%', render: row => row.due},
        {key: 'remaining', label: '남은 시간', width: '15%', render: row => <span className={row.isHurry ? accentTextClassName : ''}>{row.remaining}</span>},
        {key: 'status', label: '진행 상태', width: '14%', render: row => row.status},
        {key: 'original', label: '원문 열람', width: '14%', render: row => row.original},
    ];

    return (
        <>
            <AdminPageHeader title="신고 관리" description="긴급 신고를 우선 확인해요. 일반 신고는 영업일 기준 24시간 안에 최초 확인하고, 조치 결과는 따로 안내해요."/>
            <AdminCard title={<span className="sr-only">신고 목록</span>} className="mt-[41px] min-h-[700px] pt-[28px]!">
                <div role="tablist" aria-label="진행 상태" className="flex gap-[12px]">
                    {tabs.map(tab => {
                        // 대시보드에서 '처리 전' 으로 들어오면 그 둘을 함께 표시한다
                        const isSelected = form.report_status === tab.value
                            || (form.report_status === ConversationReportStatus.PENDING && (tab.value === 'WAITING' || tab.value === 'INVESTIGATING'));
                        return (
                            <button key={tab.label} type="button" role="tab" aria-selected={isSelected} onClick={() => setForm({report_status: tab.value, page: 1})} className={`min-w-[114px] ${isSelected ? casePrimaryButtonClassName : caseCancelButtonClassName} h-[40px]!`}>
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
                <AdminNote className="mt-[30px]">최초 확인 기한은 신고 내용을 담당자가 처음 확인하는 시점까지예요. 조치 완료 시각과 다를 수 있어요.</AdminNote>
                <OwnerListFooter
                    countLabel={listQuery.isSuccess && !isLoading ? formatListCountLabel(countMeta, '건') : null}
                    page={currentPage}
                    lastPage={lastPage}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="pt-[16px]"
                    countClassName="mt-[5px]"
                />
            </AdminCard>
        </>
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <ConversationIndex/>
        </Suspense>
    );
}
