'use client';

import {Suspense, useState} from "react";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import AdminCheckbox from "@/components/admin/AdminCheckbox";
import {AdminFilterSelect} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {adminMenuCountQueryKey} from "@/components/admin/AdminSideNav";
import AdminToolSelect from "@/components/admin/AdminToolSelect";
import {
    AdminCard,
    AdminCaseTable,
    AdminInfoRow,
    AdminNote,
    MetaSlash,
    accentTextClassName,
    bodySmallClassName,
    caseCancelButtonClassName,
    caseLabelClassName,
    casePrimaryButtonClassName,
    caseSelectClassName,
    caseNumber,
    formatShortDate,
    useAdminAssignees,
    useAdminCenterNames,
} from "@/components/admin/AdminCaseParts";
import {adminCenterFilter} from "@/components/admin/adminFilters";
import {formatAdminName} from "@/components/admin/adminRoles";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import {borderColorClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatInquiryStatus, InquiryStatus} from "@/enums/statuses";
import {AdminRole, FormatInquiryType, InquiryType} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import useAdminQuery from "@/hooks/useAdminQuery";
import axiosInstance from "@/lib/util/axiosInstance";
import {ADMIN_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {formatListCountLabel, formatNullableContact, formatNumber, toSelectOptions} from "@/lib/util/utils";

const url = '/api/admin/inquiries';

const filters = [
    adminCenterFilter,
    {key: 'type', label: '유형', allLabel: '유형 전체', options: toSelectOptions(Object.values(InquiryType), FormatInquiryType)},
    {key: 'status', label: '답변 상태', allLabel: '상태 전체', options: toSelectOptions(Object.values(InquiryStatus), FormatInquiryStatus)},
    {key: 'is_anonymous', label: '익명 여부', allLabel: '익명 여부 전체', options: [{value: '1', label: '익명 문의'}, {value: '0', label: '실명 문의'}]},
];

const sorts = [
    {value: '', label: '접수일 ↓'},
    {value: 'created_at:asc', label: '접수일 ↑'},
    {value: 'answered_at:desc', label: '답변일 ↓'},
    {value: 'answered_at:asc', label: '답변일 ↑'},
];

// 시안의 '확인 중', '처리 종료' 는 서버에 없는 상태라 그리지 않는다
const getStatus = inquiry => {
    if (inquiry.answered_at !== null) return {label: '답변 완료'};
    return inquiry.assigned_admin === null ? {label: '배정 전', isAccent: true} : {label: '접수'};
};

function InquiryStatusText({inquiry}) {
    const status = getStatus(inquiry);
    return <span className={status.isAccent ? accentTextClassName : ''}>{status.label}</span>;
}

// 오른쪽 카드: 고른 문의의 접수 정보와 담당자 배정. 본문은 상세 화면에서 사유를 남긴 뒤 본다
function InquirySummary({inquiry, centerName}) {
    const queryClient = useQueryClient();
    const {data: me} = useAdminMe();
    const isOpen = inquiry.answered_at === null;
    const canAssign = me.role === AdminRole.SUPER && isOpen;
    const assignees = useAdminAssignees(canAssign);
    const [assigneeId, setAssigneeId] = useState(inquiry.assigned_admin === null ? '' : String(inquiry.assigned_admin.id));
    const assignMutation = useMutation({
        mutationFn: () => axiosInstance.patch(`${url}/${inquiry.id}/assignee`, {admin_id: Number(assigneeId)}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: [url]}),
    });
    const isChanged = assigneeId !== '' && (inquiry.assigned_admin === null || assigneeId !== String(inquiry.assigned_admin.id));
    const isAnonymous = inquiry.is_anonymous === 1;
    const status = getStatus(inquiry);

    let note = '배정 전에는 문의 본문과 답변, 첨부 사진을 확인할 수 없어요.';
    if (!isOpen) note = '답변을 마친 문의는 원문을 열람할 수 없어요.';
    else if (inquiry.assigned_admin !== null) note = '배정된 담당자만 사유를 남긴 뒤 본문을 확인할 수 있어요.';

    return (
        <AdminCard title={caseNumber('INQUIRY', inquiry.id)} description={<>{centerName}<MetaSlash/>{FormatInquiryType[inquiry.type]}</>} className="flex flex-col">
            <span className={`mt-[39px] w-fit rounded-[8px] px-[9px] py-[5px] font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${status.isAccent
                ? `bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-brand-tint)] ${accentTextClassName}`
                : `bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-admin-fill)] ${secondaryTextClassName}`}`}>{status.label}</span>
            <div className={`mt-[28px] border-b pb-[26px] [&>div]:min-h-[48px] ${borderColorClassName}`}>
                <AdminInfoRow label="작성자">{isAnonymous ? '익명' : inquiry.center_user.name}</AdminInfoRow>
                <AdminInfoRow label="연락처">{isAnonymous ? '비공개' : formatNullableContact((inquiry.center_user.user ?? inquiry.center_user).contact)}</AdminInfoRow>
            </div>
            <AdminNote className="mt-[35px] min-h-[85px]">{note}</AdminNote>

            <label htmlFor="inquiry-assignee" className={`mt-[63px] ${caseLabelClassName}`}>담당자</label>
            <select id="inquiry-assignee" value={assigneeId} disabled={!canAssign} onChange={event => setAssigneeId(event.target.value)} className={`mt-[8px] ${caseSelectClassName}`}>
                <option value="">{canAssign ? '담당자 선택' : '배정 전'}</option>
                {inquiry.assigned_admin !== null && !assignees.some(option => option.value === String(inquiry.assigned_admin.id)) && (
                    <option value={String(inquiry.assigned_admin.id)}>{formatAdminName(inquiry.assigned_admin)}</option>
                )}
                {assignees.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <button type="button" disabled={!canAssign || !isChanged || assignMutation.isPending} onClick={() => assignMutation.mutate()} className={`mt-[60px] ${casePrimaryButtonClassName}`}>담당자 배정</button>
            {me.role !== AdminRole.SUPER && isOpen && <p className={`mt-[10px] ${bodySmallClassName} ${secondaryTextClassName}`}>담당자 배정은 최고 관리자만 할 수 있어요.</p>}
            <Link href={`/admin/inquiries/${inquiry.id}`} className={`mt-[10px] ${caseCancelButtonClassName}`}>문의 상세 보기</Link>
        </AdminCard>
    );
}

function UnassignedCount() {
    const {data} = useQuery({
        queryKey: [url, 'unassignedCount'],
        queryFn: async () => (await axiosInstance.get(url, {params: {assignee: 'unassigned', status: InquiryStatus.PENDING, per_page: 1}})).data.meta.total,
    });

    return data === undefined ? null : <> {formatNumber(data)}</>;
}

function InquiryIndex() {
    const queryClient = useQueryClient();
    const {form, setForm, search, onWordChange, searchTerm, listQuery, isPageOutOfRange, rows, selectedIds, setSelectedIds, isAllSelected, toggleAll, toggle} = useAdminQuery(url, {
        order_by: '', order_direction: '', status: '', center_id: '', type: '', is_anonymous: '', assignee: '',
    });
    const centerNames = useAdminCenterNames();
    const [pickedId, setPickedId] = useState(null);
    const [isSelecting, setIsSelecting] = useState(false);
    const selected = rows.find(row => row.id === pickedId) ?? rows[0];
    const isLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;

    const destroyMutation = useMutation({
        mutationFn: ids => axiosInstance.delete(url, {params: {ids}}),
        onSuccess: () => {
            setSelectedIds([]);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: [url]}),
                queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]}),
            ]);
        },
    });
    const destroySelected = async () => {
        const isConfirmed = await showConfirm({title: `문의 ${selectedIds.length}건을 삭제할까요?`, description: '삭제한 문의와 첨부 사진은 되돌릴 수 없어요.', confirmLabel: '삭제', isDestructive: true});
        if (isConfirmed) destroyMutation.mutate(selectedIds);
    };

    const tabs = [
        {label: '전체', assignee: '', status: ''},
        {label: <>미배정<UnassignedCount/></>, assignee: 'unassigned', status: InquiryStatus.PENDING},
        {label: '내 문의', assignee: 'me', status: ''},
    ];

    const columns = [
        {
            key: 'id',
            label: isSelecting ? <span className="flex items-center justify-center gap-[6px]"><AdminCheckbox label="이 페이지 모두 고르기" checked={isAllSelected} onChange={toggleAll}/>사건번호</span> : '사건번호',
            render: inquiry => (isSelecting
                ? <span className="flex items-center justify-center gap-[6px]"><AdminCheckbox label={`${caseNumber('INQUIRY', inquiry.id)} 고르기`} checked={selectedIds.includes(inquiry.id)} onChange={() => toggle(inquiry.id)}/>{caseNumber('INQUIRY', inquiry.id)}</span>
                : caseNumber('INQUIRY', inquiry.id)),
        },
        {key: 'center', label: '지점', width: '16%', render: inquiry => centerNames.get(inquiry.center_id) ?? '-'},
        {key: 'type', label: '유형', width: '20%', render: inquiry => FormatInquiryType[inquiry.type]},
        {key: 'created_at', label: '접수일', width: '14%', render: inquiry => formatShortDate(inquiry.created_at)},
        {key: 'assigned_admin', label: '담당자', width: '16%', render: inquiry => (inquiry.assigned_admin === null ? '미배정' : formatAdminName(inquiry.assigned_admin))},
        {key: 'status', label: '상태', width: '18%', render: inquiry => <InquiryStatusText inquiry={inquiry}/>},
    ];

    return (
        <>
            <AdminPageHeader title="문의 관리" description="목록에는 접수 정보만 표시됩니다. 배정된 담당자는 사유를 남긴 뒤 본문을 확인할 수 있어요.">
                <Link href="/admin/access-requests" className={caseCancelButtonClassName}>열람 요청 내역</Link>
            </AdminPageHeader>

            <div className="mt-[41px] grid min-h-[689px] gap-[20px] min-[1200px]:grid-cols-[minmax(0,748fr)_minmax(0,374fr)]">
                <AdminCard title="문의 내역" description="접수 순서">
                    <div role="tablist" aria-label="담당" className="mt-[19px] flex gap-[12px]">
                        {tabs.map(tab => {
                            const isSelected = form.assignee === tab.assignee;
                            return (
                                <button key={tab.assignee} type="button" role="tab" aria-selected={isSelected} onClick={() => setForm({assignee: tab.assignee, status: tab.status, page: 1})} className={`${tab.assignee === '' ? 'min-w-[84px]' : 'min-w-[106px]'} ${isSelected ? casePrimaryButtonClassName : caseCancelButtonClassName} h-[40px]!`}>
                                    <span className="whitespace-pre">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-[14px] flex flex-wrap items-center gap-[6px]">
                        {filters.map(filter => <AdminFilterSelect key={filter.key} filter={filter} value={form[filter.key]} onChange={value => setForm({[filter.key]: value, page: 1})}/>)}
                        <OwnerSearchForm label="사건번호 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}/>
                        <AdminToolSelect
                            label="정렬"
                            value={form.order_by ? `${form.order_by}:${form.order_direction}` : ''}
                            onChange={value => {
                                const [orderBy = '', orderDirection = ''] = value.split(':');
                                setForm({order_by: orderBy, order_direction: orderDirection, page: 1});
                            }}
                            options={sorts}
                        />
                        <button type="button" aria-pressed={isSelecting} onClick={() => {
                            setIsSelecting(value => !value);
                            setSelectedIds([]);
                        }} className={`${caseCancelButtonClassName} h-[36px]!`}>{isSelecting ? '선택 끝내기' : '여러 건 삭제'}</button>
                        {isSelecting && <button type="button" disabled={selectedIds.length === 0 || destroyMutation.isPending} onClick={destroySelected} className={`${casePrimaryButtonClassName} h-[36px]!`}>삭제 {selectedIds.length}</button>}
                    </div>

                    <div className="-mx-[4px] mt-[14px]">
                        <AdminCaseTable label="문의 목록" columns={columns} rows={rows} isLoading={isLoading} emptyText={listQuery.isError ? '목록을 불러오지 못했어요.' : '해당하는 문의가 없어요.'} selectedId={selected?.id} onSelect={setPickedId}/>
                    </div>

                    <OwnerListFooter
                        countLabel={listQuery.isSuccess && !isLoading ? formatListCountLabel(listQuery.data.meta, '건') : null}
                        page={form.page}
                        lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1}
                        onChangePage={page => setForm({page})}
                        className="pt-[16px]"
                        countClassName="mt-[5px]"
                    />
                </AdminCard>

                {selected
                    ? <InquirySummary key={`${selected.id}-${selected.assigned_admin?.id}`} inquiry={selected} centerName={centerNames.get(selected.center_id) ?? '-'}/>
                    : <AdminCard title="문의 정보" description="왼쪽에서 문의를 고르세요."/>}
            </div>
        </>
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <InquiryIndex/>
        </Suspense>
    );
}
