'use client';

import {useState} from "react";
import {hashKey, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import AdminCheckbox from "@/components/admin/AdminCheckbox";
import AdminToolSelect from "@/components/admin/AdminToolSelect";
import AdminEditPanel, {getAdminItemQueryKey} from "@/components/admin/AdminEditPanel";
import {adminMenuCountQueryKey} from "@/components/admin/AdminSideNav";
import {adminLineButtonClassName, adminPrimaryButtonClassName} from "@/components/admin/adminClassNames";
import {borderColorClassName, cardClassName, rowIconButtonClassName, tableHeaderLabelClassName, tableMainTextClassName, tableSubTextClassName} from "@/components/owner/ownerClassNames";
import ThemeImg from "@/components/ThemeImg";
import SwitchTrack from "@/components/app/SwitchTrack";
import useAdminQuery from "@/hooks/useAdminQuery";
import adminUtilApi from "@/lib/api/admin/adminUtilApi";
import axiosInstance from "@/lib/util/axiosInstance";
import {showConfirm} from "@/lib/util/dialog";
import {formatListCountLabel, formatNumber} from "@/lib/util/utils";

const formatGridColumn = width => (width.endsWith('fr') ? `minmax(0,${width})` : width);

// 칸 하나에 위 글자와 아래 작은 글자를 둘 때 (회원 이름과 닉네임 등)
export function AdminCellText({main, sub = null}) {
    return (
        <div className="flex min-w-0 flex-col gap-[2px]">
            <span className={`font-semibold ${tableMainTextClassName}`}>{main}</span>
            {sub !== null && <span className={tableSubTextClassName}>{sub}</span>}
        </div>
    );
}

// 표의 센터 칸. 행의 center(관리자 응답이 싣는 센터)의 이름을 보여준다. width 는 화면마다 다른 열 크기다
export const getAdminCenterColumn = width => ({
    key: 'center',
    label: '센터',
    width,
    render: item => <span className={`block ${tableMainTextClassName}`}>{item.center.name}</span>,
});

// 필터 선택지(센터, 트레이너)는 거의 바뀌지 않아 받은 뒤 5분 동안 화면을 옮겨도 다시 받지 않는다
const filterOptionsStaleTime = 5 * 60 * 1000;

export const fetchAllAdminPages = async (url, config) => {
    const items = [];
    let page = 1;
    let lastPage = 1;
    do {
        const response = await axiosInstance.get(url, {...config, params: {per_page: 1000, ...config?.params, page}});
        items.push(...response.data.data);
        lastPage = response.data.meta.last_page;
        page += 1;
    } while (page <= lastPage);
    return items;
};

export function AdminFilterSelect({filter, value, onChange}) {
    const optionsQuery = useQuery({
        queryKey: [filter.optionsUrl, 'options'],
        queryFn: async () => {
            const items = await fetchAllAdminPages(filter.optionsUrl);
            return items.map(item => ({value: String(item.id), label: filter.getOptionLabel(item)}));
        },
        enabled: !!filter.optionsUrl,
        staleTime: filterOptionsStaleTime,
    });
    const options = filter.options ?? (optionsQuery.isSuccess ? optionsQuery.data : []);

    const allOptions = filter.allLabel ? [{value: '', label: filter.allLabel}] : [];

    return <AdminToolSelect label={filter.label} value={value} onChange={onChange} options={[...allOptions, ...options]}/>;
}

// 목록에서 바로 켜고 끄는 칸 (회원권 상품, PT 상품 노출, 리뷰 나만 보기). 공용 수정 PATCH /api/admin/update 로 그 칸만 0, 1 로 바꾼다 (모델의 ADMIN_TOGGLE_FIELDS)
function AdminToggleCell({url, item, columnKey, label, onChanged}) {
    const isOn = item[columnKey] === 1;
    const toggleMutation = useMutation({
        mutationFn: () => adminUtilApi.update({model_url: `${url}/${item.id}`, [columnKey]: isOn ? 0 : 1}),
        onSuccess: onChanged,
    });

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={label}
            disabled={toggleMutation.isPending}
            onClick={event => {
                event.stopPropagation();
                toggleMutation.mutate();
            }}
            className="flex cursor-pointer rounded-full disabled:cursor-default"
        >
            <SwitchTrack isOn={isOn} size="small"/>
        </button>
    );
}

// 탭 숫자에 같이 보내는 조회 조건. 탭 값은 탭마다 바꾸고, 페이지와 정렬은 수와 상관없어 뺀다
const getTabCountFilters = (form, tabKey) => Object.fromEntries(Object.entries(form).filter(([key]) => ![tabKey, 'page', 'order_by', 'order_direction'].includes(key)));

// 탭 이름 뒤 수. 지금 고른 다른 조건(filters) 그대로 그 탭 조건으로 목록 API 를 한 행만 받아 전체 수(meta.total)를 쓴다. 센터를 고르면 그 센터 안의 수가 된다
function AdminTabCount({url, tabKey, value, filters}) {
    const params = {...filters, [tabKey]: value, per_page: 1};
    const countQuery = useQuery({
        queryKey: [url, 'tabCount', params],
        queryFn: async () => {
            const response = await axiosInstance.get(url, {params});
            return response.data.meta.total;
        },
    });

    if (countQuery.isLoading) return <CountSkeleton/>;
    if (countQuery.isError) return null;
    return <span>{formatNumber(countQuery.data)}</span>;
}

export default function AdminIndex({
    url,
    name,
    unit,
    columns,
    initialForm = {},
    tabs = null,
    filters = [],
    sorts = [],
    searchLabel = null,
    searchMaxLength,
    bulkDestroy = null,
    createLabel = null,
    panel = null,
    emptyText,
}) {
    const queryClient = useQueryClient();
    const {form, setForm, search, onWordChange, searchTerm, listQuery, isPageOutOfRange, rows, selectedIds, setSelectedIds, isAllSelected, toggleAll, toggle} = useAdminQuery(url, {
        order_by: '',
        order_direction: '',
        ...initialForm,
    });
    // 수정 패널에 띄운 행. 추가는 {id: null} 이다. 닫으면 null 로 두지 않고 열림만 꺼서 닫는 동안 내용이 비지 않게 한다
    const [panelItem, setPanelItem] = useState({id: null});
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    const isBulkDestroyShown = bulkDestroy !== null && !(bulkDestroy.isHidden?.(form) ?? false);
    const sortOptions = typeof sorts === 'function' ? sorts(form) : sorts;
    const gridTemplateColumns = [
        ...(isBulkDestroyShown ? ['49.81px'] : []),
        ...columns.map(column => formatGridColumn(column.width ?? '1fr')),
        ...(panel ? ['64px'] : []),
    ].join(' ');
    const rowStyle = {gridTemplateColumns};
    // 체크박스 열이 없는 화면은 첫 칸을 툴바, 푸터와 같은 왼쪽 여백에 둔다 (없으면 첫 칸 글자가 카드 테두리에 붙는다)
    const getColumnPaddingClassName = index => (index === 0 && !isBulkDestroyShown ? 'pr-[12px] pl-[19.48px]' : 'pr-[12px]');

    // 탭, 필터, 버튼이 하나도 없는 목록(원문 승인 요청)은 빈 도구줄을 두지 않는다
    const isToolbarShown = tabs !== null || filters.length > 0 || searchLabel !== null || sortOptions.length > 0 || isBulkDestroyShown || createLabel !== null;

    const invalidateQueries = (excludedQueryHashes = []) => Promise.all([
        queryClient.invalidateQueries({queryKey: [url], predicate: query => !excludedQueryHashes.includes(query.queryHash)}),
        queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]}),
    ]);
    const invalidateList = () => invalidateQueries();

    const destroyMutation = useMutation({
        mutationFn: ids => axiosInstance.delete(url, {params: {ids}}),
        // 지운 행의 상세(수정 패널의 쿼리)는 다시 받지 않는다
        // 패널에서 지우면 패널이 닫히기 전에 이 무효화가 먼저 돌아(mutate 에 넘긴 onSuccess 가 나중) 없는 행을 다시 받아 404 알림이 떴다
        // 고른 행 목록에서는 지운 행만 뺀다. 패널에서 한 행을 지워도 표에서 골라둔 다른 행은 그대로 고른 채로 둔다
        onSuccess: (response, ids) => {
            setSelectedIds(selectedIdList => selectedIdList.filter(selectedId => !ids.includes(selectedId)));
            return invalidateQueries(ids.map(id => hashKey(getAdminItemQueryKey(url, id))));
        },
    });

    const destroySelected = async () => {
        const isConfirmed = await showConfirm({...bulkDestroy.getConfirm(selectedIds.length), confirmLabel: bulkDestroy.label, isDestructive: true});
        if (isConfirmed) destroyMutation.mutate(selectedIds);
    };

    const openPanel = item => {
        setPanelItem(item);
        setIsPanelOpen(true);
    };

    // 탭을 바꿀 때 지금 정렬이 그 탭의 정렬 선택지에 없으면 기본 정렬로 되돌린다 (회원 탈퇴 탭의 탈퇴일 정렬을 고른 채 활동 중 탭으로 가는 경우)
    const selectTab = value => {
        const currentSort = form.order_by ? `${form.order_by}:${form.order_direction}` : '';
        const nextSortOptions = typeof sorts === 'function' ? sorts({...form, [tabs.key]: value}) : sorts;
        const isSortKept = currentSort === '' || nextSortOptions.some(sort => sort.value === currentSort);
        setForm({[tabs.key]: value, page: 1, ...(isSortKept ? {} : {order_by: '', order_direction: ''})});
    };

    const changeSort = value => {
        const [orderBy = '', orderDirection = ''] = value.split(':');
        setForm({order_by: orderBy, order_direction: orderDirection, page: 1});
    };

    // 조회 조건을 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다 (대표 웹 목록과 같다)
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;

    return (
        <>
            <section className={cardClassName}>
                {isToolbarShown && (
                    <div className={`flex min-h-[68px] flex-wrap items-center justify-between gap-[12px] border-b-[0.667px] py-[12px] pr-[12px] pl-[19.48px] ${borderColorClassName}`}>
                        {tabs ? (
                            <OwnerStatusTabs
                                label={tabs.label}
                                tabs={tabs.items.map(tab => ({
                                    key: tab.value,
                                    label: <span className="flex items-center gap-[4px]">{tab.label}<AdminTabCount url={url} tabKey={tabs.key} value={tab.value} filters={getTabCountFilters(form, tabs.key)}/></span>,
                                }))}
                                selectedKey={form[tabs.key]}
                                onSelect={selectTab}
                                className="items-center gap-[7.97px] p-[4px]"
                                tabClassName="px-[8px]"
                            />
                        ) : <span/>}
                        <div className="flex min-w-0 flex-wrap items-center justify-end gap-[6px]">
                            {filters.map(filter => (
                                <AdminFilterSelect key={filter.key} filter={filter} value={form[filter.key]} onChange={value => setForm({[filter.key]: value, page: 1})}/>
                            ))}
                            {searchLabel && <OwnerSearchForm label={searchLabel} searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={searchMaxLength}/>}
                            {sortOptions.length > 0 && (
                                <AdminToolSelect
                                    label="정렬"
                                    value={form.order_by ? `${form.order_by}:${form.order_direction}` : ''}
                                    onChange={changeSort}
                                    options={sortOptions}
                                />
                            )}
                            {isBulkDestroyShown && (
                                <button type="button" onClick={destroySelected} disabled={selectedIds.length === 0 || destroyMutation.isPending} className={adminLineButtonClassName}>
                                    {bulkDestroy.label}{selectedIds.length > 0 && ` ${selectedIds.length}`}
                                </button>
                            )}
                            {createLabel && (
                                <button type="button" aria-haspopup="dialog" onClick={() => openPanel({id: null})} className={adminPrimaryButtonClassName}>
                                    {createLabel}
                                    <Img className="size-[16px] flex-none" src="/images/owner-users/icon_add.svg" width={16} height={16} alt=""/>
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div role="table" aria-label={`${name} 목록`} aria-busy={isListLoading}>
                    <div role="row" style={rowStyle} className={`grid h-[48px] items-center border-b-[0.667px] ${borderColorClassName}`}>
                        {isBulkDestroyShown && (
                            <span role="columnheader" className="pl-[18.48px]">
                                <AdminCheckbox label={`이 페이지 ${name} 모두 고르기`} checked={isAllSelected} onChange={toggleAll}/>
                            </span>
                        )}
                        {columns.map((column, index) => <span key={column.key} role="columnheader" className={`${getColumnPaddingClassName(index)} ${tableHeaderLabelClassName}`}>{column.label}</span>)}
                        {panel && <span role="columnheader" className="sr-only">수정</span>}
                    </div>

                    {isListLoading && Array.from({length: 10}, (_, index) => (
                        <div key={index} role="row" style={rowStyle} className={`grid min-h-[62.67px] items-center border-b-[0.667px] ${borderColorClassName}`}>
                            {isBulkDestroyShown && <span className="pl-[18.48px]"><Skeleton className="size-[16px] rounded-[4px]"/></span>}
                            {columns.map((column, index) => <span key={column.key} className={getColumnPaddingClassName(index)}><Skeleton className="h-[14px] w-[70%] rounded-[4px]"/></span>)}
                            {panel && <span/>}
                        </div>
                    ))}

                    {!isListLoading && listQuery.isSuccess && rows.length === 0 && (
                        <EmptyNotice className="py-[60px] text-center">{emptyText}</EmptyNotice>
                    )}
                    {!isListLoading && listQuery.isError && (
                        <EmptyNotice className="py-[60px] text-center">목록을 불러오지 못했어요.</EmptyNotice>
                    )}

                    {!isListLoading && rows.map(item => (
                        <div
                            key={item.id}
                            role="row"
                            style={rowStyle}
                            onClick={panel ? () => openPanel(item) : undefined}
                            className={`grid min-h-[62.67px] items-center border-b-[0.667px] ${borderColorClassName} ${panel ? 'cursor-pointer hover:bg-[var(--prot-color-surface-canvas)] dark:hover:bg-[var(--prot-dark-background-secondary)]' : ''}`}
                        >
                            {isBulkDestroyShown && (
                                <span role="cell" className="pl-[18.48px]">
                                    <AdminCheckbox label={`${name} 고르기`} checked={selectedIds.includes(item.id)} onChange={() => toggle(item.id)}/>
                                </span>
                            )}
                            {columns.map((column, index) => (
                                <div key={column.key} role="cell" className={`min-w-0 ${getColumnPaddingClassName(index)}`}>
                                    {column.isToggle && <AdminToggleCell url={url} item={item} columnKey={column.key} label={column.label} onChanged={invalidateList}/>}
                                    {!column.isToggle && (column.render ? column.render(item) : <span className={`block ${tableMainTextClassName}`}>{item[column.key]}</span>)}
                                </div>
                            ))}
                            {panel && (
                                <span role="cell">
                                    <button type="button" aria-label={`${name} 정보 보기`} aria-haspopup="dialog" onClick={event => {
                                        event.stopPropagation();
                                        openPanel(item);
                                    }} className={rowIconButtonClassName}>
                                        <ThemeImg className="size-[16px]" src="/images/owner-common/icon_more.svg" darkSrc="/images/owner-common/icon_more_dark.svg" width={16} height={16} alt=""/>
                                    </button>
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={listQuery.isSuccess && !isListLoading ? formatListCountLabel(listQuery.data.meta, unit) : null}
                    page={form.page}
                    lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1}
                    onChangePage={page => setForm({page})}
                    className="px-[19.48px] pt-[16px] pb-[18px]"
                    countClassName="mt-[5px]"
                />
            </section>

            {panel && (
                <AdminEditPanel
                    url={url}
                    name={name}
                    config={panel}
                    itemId={panelItem.id}
                    isOpen={isPanelOpen}
                    onClose={() => setIsPanelOpen(false)}
                    onChanged={invalidateList}
                    onDestroy={(id, mutateOptions) => destroyMutation.mutate([id], mutateOptions)}
                    isDestroying={destroyMutation.isPending}
                />
            )}
        </>
    );
}
