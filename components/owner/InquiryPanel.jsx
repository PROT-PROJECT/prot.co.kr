'use client';

import {useRef, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import PanelBackButton from "@/components/owner/PanelBackButton";
import InquiryDetail from "@/components/owner/InquiryDetail";
import {inquiryEmptyText} from "@/components/owner/DashboardInquiryCard";
import useQueryForm from "@/hooks/useQueryForm";
import useGoBack from "@/hooks/useGoBack";
import useOverlayLock from "@/hooks/useOverlayLock";
import useOwnerInquirySummaryQuery from "@/hooks/useOwnerInquirySummaryQuery";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import {InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType} from "@/enums/types";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";
import {formatReceivedTime, getInquiryAuthorName, getNextPageParam, getTotal} from "@/lib/util/utils";

const inquiryPanelKey = 'inquiries';

const inquiryPageSize = 10;
const skeletonInquiryCount = 5;

const listClassName = 'mt-[9.72px] flex min-h-0 flex-1 flex-col gap-[6.42px] px-[10.71px] py-[6.43px]';

const inquiryRowClassName = 'flex h-[75.06px] w-full flex-col rounded-[12.387px] border-[1.032px] border-[var(--prot-color-supporting-000000-alpha-0)] pt-[12px] pr-[12.53px] pl-[14px] text-left';

const filters = {
    all: 'all',
    unanswered: 'unanswered',
};

const chipClassName = 'flex h-[38px] flex-none cursor-pointer items-center rounded-[103.225px] border-[1.032px] px-[12.968px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function InquiryPanel() {
    const {form, setForm} = useQueryForm({panel: '', inquiry_id: ''});
    const [filter, setFilter] = useState(filters.all);
    const panelRef = useRef(null);
    const goBack = useGoBack(OWNER_DASHBOARD_PATH);

    const isOpen = form.panel === inquiryPanelKey;
    const [selectedInquiryId, setSelectedInquiryId] = useState(form.inquiry_id);
    if (isOpen && form.inquiry_id !== selectedInquiryId) setSelectedInquiryId(form.inquiry_id);
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setFilter(filters.all);
    }
    const status = filter === filters.unanswered ? InquiryStatus.PENDING : '';

    const summaryQuery = useOwnerInquirySummaryQuery({enabled: isOpen});
    const {data, isLoading, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['owner', 'inquiries', 'panel', {status}],
        queryFn: ({pageParam}) => ownerInquiriesApi.index({status, page: pageParam, per_page: inquiryPageSize}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen,
    });
    const isListLoading = isLoading || isPlaceholderData;

    useOverlayLock(isOpen, panelRef);

    const chips = [
        {key: filters.all, label: '전체'},
        {key: filters.unanswered, label: '미응답'},
    ];

    return (
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div className={`absolute inset-0 transition-opacity duration-300 ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}>
                <div className="absolute inset-0 bg-[rgba(0,0,0,0.45)] dark:bg-[rgba(19,19,19,0.45)]"/>
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="inquiry-panel-title"
                    tabIndex={-1}
                    className="absolute top-0 right-0 flex h-full max-w-full outline-none"
                >
                    <div className="flex h-full w-[317.19px] flex-none flex-col border-r-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <div className="flex flex-none items-start">
                            <PanelBackButton onClick={goBack} ariaLabel="뒤로가기" className="mt-[20.89px] ml-[19.29px]"/>
                            <div className="mt-[17.28px] ml-[8.59px] min-w-0 flex-1 pr-[19px]">
                                <h2 id="inquiry-panel-title" className="truncate text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 문의</h2>
                                <p className={`mt-[3px] truncate ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>회원 앱에서 접수된 요청</p>
                            </div>
                        </div>

                        <div className="mt-[5.38px] ml-[19px] flex flex-none gap-[6px]">
                            {chips.map(chip => {
                                const isSelected = chip.key === filter;
                                return (
                                    <button key={chip.key} type="button" aria-pressed={isSelected} onClick={() => setFilter(chip.key)} className={`${chipClassName} gap-[4px] ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                                        {chip.label}
                                        {chip.key === filters.unanswered && summaryQuery.isLoading && <CountSkeleton/>}
                                        {chip.key === filters.unanswered && summaryQuery.data !== undefined && <span>{summaryQuery.data.pending_count}</span>}
                                    </button>
                                );
                            })}
                        </div>

                        {isListLoading && (
                            <ul aria-busy="true" className={`overflow-hidden ${listClassName}`}>
                                {Array.from({length: skeletonInquiryCount}, (_, index) => (
                                    <li key={index} className={`flex-none ${inquiryRowClassName}`}>
                                        <span className="mt-[3px] flex gap-[8px]">
                                            <Skeleton className="h-[14px] w-[40px] rounded-[4px]"/>
                                            <Skeleton className="h-[14px] w-[100px] rounded-[4px]"/>
                                        </span>
                                        <Skeleton className="mt-[15px] h-[14px] w-[80%] rounded-[4px]"/>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {!isListLoading && data !== undefined && getTotal(data) === 0 && (
                            <EmptyNotice className="mt-[16px] px-[22px]">{filter === filters.unanswered ? inquiryEmptyText.unanswered : inquiryEmptyText.all}</EmptyNotice>
                        )}
                        {!isListLoading && data !== undefined && getTotal(data) > 0 && (
                            <ul className={`overflow-y-auto overscroll-contain ${listClassName}`}>
                                <InfiniteList data={data} renderer={inquiry => {
                                    const isSelected = String(inquiry.id) === selectedInquiryId;
                                    return (
                                        <li key={inquiry.id} className="flex-none">
                                            <button
                                                type="button"
                                                aria-current={isSelected ? 'true' : undefined}
                                                onClick={() => setForm({inquiry_id: String(inquiry.id)})}
                                                className={`cursor-pointer ${inquiryRowClassName}`}
                                            >
                                                <span className="flex items-center">
                                                    <span className="flex min-w-0 flex-1 items-center gap-[8px] pr-[8px]">
                                                        <span className={`max-w-[50%] flex-none truncate ${bodySmallClassName} font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{getInquiryAuthorName(inquiry)}</span>
                                                        <span className="min-w-0 truncate text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                                                            {FormatInquiryType[inquiry.type]}, {formatReceivedTime(inquiry.created_at)}
                                                        </span>
                                                    </span>
                                                    <span className={`size-[7.504px] flex-none rounded-[3.757px] ${inquiry.status === InquiryStatus.PENDING ? 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]' : ''}`}/>
                                                </span>
                                                <span className={`mt-[9px] block truncate ${bodySmallClassName} ${isSelected
                                                    ? 'font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]'
                                                    : 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>
                                                    {inquiry.title}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                }}/>
                                <li className="flex-none">
                                    <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                                </li>
                            </ul>
                        )}
                    </div>

                    {selectedInquiryId && <InquiryDetail key={selectedInquiryId} inquiryId={selectedInquiryId} isEnabled={isOpen}/>}
                </div>
            </div>
        </div>
    );
}
