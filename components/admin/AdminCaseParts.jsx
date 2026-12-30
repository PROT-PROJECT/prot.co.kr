'use client';

import {Fragment} from "react";
import {useQuery} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import {adminCenterFilter} from "@/components/admin/adminFilters";
import {canTakeCase} from "@/components/admin/adminRoles";
import {adminSelectArrowClassName} from "@/components/admin/adminClassNames";
import {borderColorClassName, cardClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import {FormatAdminRole} from "@/enums/types";
import {formatDateTime} from "@/lib/util/utils";

// 문의, 신고, 열람 요청 화면(Figma 본사 관리자 웹 / 문의 배정과 신고 처리)이 같이 쓰는 부품

export const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
export const accentTextClassName = 'text-[#c52f25] dark:text-[#ff8075]';

export const caseControlClassName = `w-full min-w-0 rounded-[12px] border px-[14px] outline-none disabled:opacity-60 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
export const caseInputClassName = `h-[46px] ${caseControlClassName}`;
export const caseSelectClassName = `${caseInputClassName} ${adminSelectArrowClassName}`;
export const caseCheckboxClassName = 'size-[22px] flex-none cursor-pointer appearance-none rounded-[6px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] bg-center bg-no-repeat checked:border-transparent checked:bg-[var(--prot-color-brand-primary)] checked:bg-[url(/images/admin/icon_check_white.svg)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-transparent dark:checked:bg-[var(--prot-dark-brand-primary)]';
export const caseTextareaClassName = `block h-[101px] resize-none py-[12px] ${caseControlClassName}`;
export const caseLabelClassName = `block font-bold ${bodySmallClassName} ${primaryTextClassName}`;

const caseButtonClassName = `flex h-[46px] cursor-pointer items-center justify-center rounded-[12px] border px-[16px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName}`;
export const caseCancelButtonClassName = `${caseButtonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
export const casePrimaryButtonClassName = `${caseButtonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

export const caseNumber = (targetType, id) => `${targetType === 'CONVERSATION' ? 'R' : 'Q'}-${id}`;

// 설명 줄의 "A / B" 구분. 시안은 빗금 양옆이 넓다
export const MetaSlash = () => <span className="px-[14px]">/</span>;

// 05.20
export const formatShortDate = value => formatDateTime(value, '.').slice(5, 10);
// 05.20 10:10
// 시안은 날짜와 시각 사이가 넓다. 글자 수가 같은 넓은 빈칸을 써서 자리로 자르는 곳은 그대로 된다
export const formatShortDateTime = value => formatDateTime(value, '.').slice(5).replace(' ', '\u2002');

export function AdminCard({title, description = null, className = '', children}) {
    return (
        <section className={`min-w-0 p-[24px] ${cardClassName} ${className}`}>
            <h2 className={`text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold tracking-[-0.015em] ${primaryTextClassName}`}>{title}</h2>
            {description !== null && <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>}
            {children}
        </section>
    );
}

export function AdminNote({className = '', children}) {
    return <p className={`rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[18px] dark:bg-[var(--prot-dark-admin-fill)] ${bodySmallClassName} ${secondaryTextClassName} ${className}`}>{children}</p>;
}

// 열람 승인 요청의 안내 상자. 종료 시각은 서버가 요구하는데 시안에 칸이 없어 상자 안에 둔다
export function AdminUntilNote({value, onChange, disabled, className = '', children}) {
    return (
        <div className={`rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[14px] dark:bg-[var(--prot-dark-admin-fill)] ${bodySmallClassName} ${secondaryTextClassName} ${className}`}>
            <p>{children}</p>
            <label className="mt-[8px] flex items-center gap-[10px] whitespace-nowrap">열람 종료 시각
                <input type="datetime-local" value={value} disabled={disabled} onChange={event => onChange(event.target.value)} className={`${caseInputClassName} h-[36px]! min-w-0 flex-1`}/>
            </label>
        </div>
    );
}

export function AdminInfoRow({label, children}) {
    return (
        <div className="flex min-h-[54px] items-center justify-between gap-[16px]">
            <span className={`flex-none ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`min-w-0 truncate text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-bold ${primaryTextClassName}`}>{children}</span>
        </div>
    );
}

// columns: [{key, label, render(row)}]. selectedId 를 주면 그 줄을 칠하고, onSelect 를 주면 줄을 눌러 고른다
// expandedId 와 renderExpanded 를 주면 그 줄 아래에 한 칸짜리 줄을 편다
export function AdminCaseTable({label, columns, rows, isLoading, emptyText, rowClassName = 'h-[66px]', selectedId, onSelect, expandedId, renderExpanded}) {
    return (
        <>
            <div className="overflow-x-auto">
                <table aria-label={label} aria-busy={isLoading} className={`w-full table-fixed text-center whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>
                    <thead className={secondaryTextClassName}>
                        <tr className="h-[43px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-admin-fill)]">
                            {columns.map((column, index) => (
                                <th key={column.key} scope="col" style={{width: column.width}} className={`font-bold ${index === 0 ? 'rounded-l-[10px]' : ''} ${index === columns.length - 1 ? 'rounded-r-[10px]' : ''}`}>{column.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && Array.from({length: 6}, (_, index) => (
                            <tr key={index} className={`border-b ${rowClassName} ${borderColorClassName}`}>
                                <td colSpan={columns.length}><Skeleton className="h-[14px] w-full rounded-[4px]"/></td>
                            </tr>
                        ))}
                        {!isLoading && rows.map(row => (
                            <Fragment key={row.id}>
                                <tr
                                    aria-selected={onSelect ? row.id === selectedId : undefined}
                                    tabIndex={onSelect ? 0 : undefined}
                                    onClick={onSelect ? () => onSelect(row.id) : undefined}
                                    onKeyDown={onSelect ? event => {
                                        if (event.key === 'Enter' && event.target === event.currentTarget) onSelect(row.id);
                                    } : undefined}
                                    className={`border-b font-medium ${rowClassName} ${borderColorClassName} ${onSelect ? 'cursor-pointer' : ''} ${row.id === selectedId ? 'bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-brand-tint)]' : ''}`}
                                >
                                    {columns.map((column, index) => <td key={column.key} className={`truncate px-[4px] ${index === 0 ? 'font-bold' : ''}`}>{column.render(row)}</td>)}
                                </tr>
                                {renderExpanded && row.id === expandedId && (
                                    <tr className={`border-b ${borderColorClassName}`}>
                                        <td colSpan={columns.length} className="p-[16px] text-left whitespace-normal">{renderExpanded(row)}</td>
                                    </tr>
                                )}
                            </Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
            {!isLoading && rows.length === 0 && <p className={`py-[60px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>{emptyText}</p>}
        </>
    );
}

// 센터 id → 이름. 센터 필터와 같은 쿼리를 쓴다 (문의 목록 응답에는 센터가 없다)
export function useAdminCenterNames() {
    const {data} = useQuery({
        queryKey: [adminCenterFilter.optionsUrl, 'options'],
        queryFn: async () => {
            const centers = await fetchAllAdminPages(adminCenterFilter.optionsUrl);
            return centers.map(center => ({value: String(center.id), label: center.name}));
        },
        staleTime: 5 * 60 * 1000,
    });

    return new Map(data?.map(option => [Number(option.value), option.label]));
}

// 담당자로 고를 수 있는 관리자 (최고 관리자만 목록을 받을 수 있다)
export function useAdminAssignees(isEnabled) {
    const {data} = useQuery({
        queryKey: ['/api/admin/admins', 'assignees'],
        queryFn: async () => {
            const admins = await fetchAllAdminPages('/api/admin/admins');
            return admins.filter(admin => canTakeCase(admin.role)).map(admin => ({value: String(admin.id), label: `${admin.name} (${FormatAdminRole[admin.role]})`}));
        },
        enabled: isEnabled,
    });

    return data ?? [];
}
