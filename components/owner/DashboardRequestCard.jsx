'use client';

import {Suspense} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import {cardClassName} from "@/components/owner/ownerClassNames";
import useQueryForm from "@/hooks/useQueryForm";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

const chipClassName = 'flex h-[38px] min-w-[44px] flex-none cursor-pointer items-center justify-center rounded-[100px] border px-[7px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

const confirmClassName = 'mt-[16.5px] ml-[6px] flex h-[30px] w-[50.08px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const dashboardRequestRowCount = 5;

const rowClassName = 'flex h-[63px] items-start border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pl-[1px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

export default function DashboardRequestCard({source, ...cardProps}) {
    return (
        <Suspense fallback={<RequestCardView {...cardProps} isCountsLoading counts={null} isRowsLoading rows={null} isUnansweredOnly={false} onUnansweredOnlyChange={() => {}}/>}>
            <RequestCardContent source={source} {...cardProps}/>
        </Suspense>
    );
}

function RequestCardContent({source, ...cardProps}) {
    const {form, setForm} = useQueryForm({status: ''}, {syncUrl: false});
    const params = {...form, per_page: dashboardRequestRowCount};

    const countsQuery = useQuery({
        queryKey: source.countsQueryKey,
        queryFn: source.fetchCounts,
        select: source.selectCounts,
    });
    const listQuery = useQuery({
        queryKey: [...source.listQueryKey, params],
        queryFn: () => source.fetchRows(params),
        select: source.selectRows,
    });

    return (
        <RequestCardView
            {...cardProps}
            isCountsLoading={countsQuery.isLoading}
            counts={countsQuery.data === undefined ? null : countsQuery.data}
            isRowsLoading={listQuery.isLoading || listQuery.isPlaceholderData}
            rows={listQuery.data === undefined ? null : listQuery.data}
            isUnansweredOnly={form.status === source.pendingStatus}
            onUnansweredOnlyChange={isUnansweredOnly => setForm({status: isUnansweredOnly ? source.pendingStatus : ''})}
        />
    );
}

function RequestCardView({header, emptyText, confirmHrefPrefix, onConfirm, viewAllLabel, viewAllHref, isCountsLoading, counts, isRowsLoading, rows, isUnansweredOnly, onUnansweredOnlyChange}) {
    const isSamePageLink = viewAllHref.startsWith(OWNER_DASHBOARD_PATH);

    const chips = [
        {isUnanswered: false, label: '전체', getCount: () => counts.total},
        {isUnanswered: true, label: '미응답', getCount: () => counts.unanswered},
    ];

    return (
        <section className={`flex min-w-0 flex-col pt-[16.58px] pr-[21px] pb-[14.08px] pl-[19px] ${cardClassName}`}>
            {header}

            <div className="mt-[30.34px] ml-[0.19px] flex gap-[var(--prot-shared-itemspacing-6,6px)]">
                {chips.map(chip => {
                    const isSelected = chip.isUnanswered === isUnansweredOnly;
                    return (
                        <button key={chip.label} type="button" aria-pressed={isSelected} onClick={() => onUnansweredOnlyChange(chip.isUnanswered)} className={`${chipClassName} gap-[4px] ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                            {isCountsLoading && <>{chip.label}<CountSkeleton/></>}
                            {!isCountsLoading && (counts === null ? chip.label : `${chip.label} ${chip.getCount()}`)}
                        </button>
                    );
                })}
            </div>

            {isRowsLoading && (
                <ul aria-busy="true" className="mt-[5.08px] flex flex-1 flex-col gap-[8px]">
                    {Array.from({length: dashboardRequestRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <div className="min-w-0 flex-1 pt-[13.92px] pr-[8px]">
                                <Skeleton className="h-[14px] w-[60px] rounded-[4px]"/>
                                <Skeleton className="mt-[6.67px] h-[14px] w-[70%] rounded-[4px]"/>
                            </div>
                            <Skeleton className="mt-[16.5px] h-[30px] w-[50.08px] flex-none rounded-[10px]"/>
                            <span className="ml-[14.92px] w-[7px] flex-none"/>
                        </li>
                    ))}
                </ul>
            )}
            {!isRowsLoading && rows !== null && rows.length === 0 && (
                <EmptyNotice className="mt-[17px] flex-1">{isUnansweredOnly ? emptyText.unanswered : emptyText.all}</EmptyNotice>
            )}
            {!isRowsLoading && rows !== null && rows.length > 0 && (
                <ul className="mt-[5.08px] flex flex-1 flex-col gap-[8px]">
                    {rows.map(row => (
                        <li key={row.id} className={rowClassName}>
                            <div className="min-w-0 flex-1 pt-[11.92px] pr-[8px]">
                                <p className="truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{row.name}</p>
                                <p className="mt-[0.67px] truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{row.message}</p>
                            </div>
                            <p className="mt-[22.5px] flex-none text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{row.time}</p>
                            {confirmHrefPrefix ? (
                                <Link href={`${confirmHrefPrefix}${row.id}`} scroll={false} className={confirmClassName}>확인</Link>
                            ) : (
                                <button type="button" aria-haspopup="dialog" onClick={() => onConfirm(row)} className={confirmClassName}>확인</button>
                            )}
                            <span className="mt-[28.25px] ml-[14.92px] size-[7px] flex-none">
                                {row.isUnanswered && <span className="block size-[7px] rounded-[var(--prot-shared-cornerradius-7,7px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            <Link href={viewAllHref} scroll={!isSamePageLink} className="mt-[17.92px] ml-[1px] self-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">
                {viewAllLabel}
            </Link>
        </section>
    );
}
