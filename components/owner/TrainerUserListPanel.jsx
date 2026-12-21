'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import SidePanel from "@/components/owner/SidePanel";
import useQueryForm from "@/hooks/useQueryForm";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {FormatUserStatus, TrainerUserStatusValues, UserStatus} from "@/enums/statuses";
import {bodySmallClassName, labelSmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {getNextPageParam, getTotal, getTrainerUserDetail} from "@/lib/util/utils";
import useDragScroll from "@/hooks/useDragScroll";

const statusKeys = ['', ...TrainerUserStatusValues];

const statusBadgeClassNames = {
    [UserStatus.ACTIVE]: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [UserStatus.EXPIRING]: 'bg-[var(--prot-color-status-warning-alpha-10)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.NEW]: 'bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.EXPIRED]: 'bg-[var(--prot-color-text-secondary-alpha-10)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

const skeletonCardCount = 5;

export const panelCardClassName = 'rounded-[20.474px] border-[1.137px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.137px_1.137px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const chipClassName = 'flex h-[40.27px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[113.742px] border-[1.137px] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';
const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const userCardClassName = `flex w-full items-center gap-[13.649px] p-[15.545px] text-left ${panelCardClassName}`;

const nameClassName = 'min-w-0 truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const chevronIcon = <ThemeImg className="size-[20.474px] flex-none" src="/images/owner-trainers/icon_chevron_right.svg" darkSrc="/images/owner-trainers/icon_chevron_right_dark.svg" width={20} height={20} alt=""/>;

const trainerUserDetailSeparator = ' / ';

export default function TrainerUserListPanel({isOpen, onClose, centerTrainer, onSelectUser}) {
    const dragScrollRef = useDragScroll();

    const titleId = useId();
    const {form, setForm, searchTerm, onWordChange, search, clearForm} = useQueryForm({status: '', word: ''}, {syncUrl: false});
    const listRef = useRef(null);

    useEffect(() => {
        if (isOpen) listRef.current.scrollTop = 0;
    }, [isOpen]);
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) clearForm();
    }

    const params = form;
    const centerTrainerId = centerTrainer === null ? null : centerTrainer.id;
    const {data, isLoading, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['owner', 'center-trainers', centerTrainerId, 'users', params],
        queryFn: ({pageParam}) => ownerCenterTrainersApi.users(centerTrainerId, {...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen && centerTrainerId !== null,
    });
    const isListLoading = isLoading || isPlaceholderData;
    const isLoaded = !isListLoading && data !== undefined;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[443.59px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"
        >
            <div className="flex h-full min-h-0 flex-col px-[22.748px] pt-[18.875px] pb-[146.337px]">
                <h2 id={titleId} className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원</h2>

                <form role="search" onSubmit={search} className="mt-[34.584px] flex h-[54.596px] items-center gap-[11.374px] rounded-[113.742px] border-[1.137px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20.094px] drop-shadow-[0px_1.137px_1.137px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="size-[20.474px] flex-none" src="/images/owner-trainers/icon_search_large.svg" darkSrc="/images/owner-trainers/icon_search_large_dark.svg" width={20} height={20} alt=""/>
                    <input
                        type="text"
                        enterKeyHint="search"
                        aria-label="회원 이름 검색"
                        placeholder="이름 검색"
                        maxLength={NAME_SEARCH_WORD_MAX_LENGTH}
                        value={searchTerm}
                        onChange={onWordChange}
                        className="h-[26px] min-w-0 flex-1 bg-transparent font-medium text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]"
                    />
                </form>

                <div ref={dragScrollRef} role="group" aria-label="회원 상태" className="-mx-[22.748px] mt-[9.099px] flex h-[44.735px] gap-[6.825px] overflow-x-auto px-[22.747px] pt-[4.465px] scrollbar-hidden">
                    {statusKeys.map(statusKey => {
                        const label = statusKey === '' ? '전체' : FormatUserStatus[statusKey];
                        return (
                            <button
                                key={statusKey}
                                type="button"
                                aria-pressed={statusKey === form.status}
                                onClick={() => setForm({...form, status: statusKey})}
                                className={`${chipClassName} ${statusKey === form.status ? selectedChipClassName : otherChipClassName}`}
                            >
                                {isListLoading && <>{label}<CountSkeleton/></>}
                                {!isListLoading && (isLoaded ? `${label} ${statusKey === '' ? data.pages[0].total_count : data.pages[0].status_counts[statusKey]}` : label)}
                            </button>
                        );
                    })}
                </div>

                <div className={`mt-[9.099px] flex items-start justify-between gap-[12px] px-[4.55px] pt-[6.825px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                    <p className="flex h-[var(--prot-bodysmall-lineheight)] min-w-0 items-center truncate">
                        {isListLoading && <Skeleton as="span" className="inline-block h-[14px] w-[48px] rounded-[4px]"/>}
                        {isLoaded && `총 ${getTotal(data)}명`}
                    </p>
                    <span className="flex-none whitespace-nowrap">최근활동순</span>
                </div>

                <ul ref={listRef} aria-busy={isListLoading} className="-mx-[22.748px] mt-[9.099px] flex min-h-0 flex-1 flex-col gap-[9.099px] overflow-y-auto overscroll-contain px-[22.748px]">
                    {isListLoading && Array.from({length: skeletonCardCount}, (_, index) => (
                        <li key={index} className="flex-none">
                            <div className={userCardClassName}>
                                <span className="flex min-w-0 flex-1 flex-col gap-[3.412px]">
                                    <span className="flex items-center gap-[6.825px]">
                                        <Skeleton className="my-[4px] h-[16px] w-[56px] rounded-[4px]"/>
                                        <Skeleton className="h-[26.825px] w-[52px] rounded-[6.825px]"/>
                                    </span>
                                    <Skeleton className="my-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                                </span>
                                {chevronIcon}
                            </div>
                        </li>
                    ))}
                    {isLoaded && getTotal(data) === 0 && (
                        <li className="flex-none"><EmptyNotice className="px-[4.55px]">{form.status === '' && form.word === '' ? '담당 회원이 없어요' : '조건에 맞는 회원이 없어요'}</EmptyNotice></li>
                    )}
                    {isLoaded && (
                        <InfiniteList data={data} renderer={trainerUser => (
                            <li key={trainerUser.id} className="flex-none">
                                <button type="button" aria-haspopup="dialog" onClick={() => onSelectUser(trainerUser)} className={`cursor-pointer ${userCardClassName}`}>
                                    <span className="flex min-w-0 flex-1 flex-col gap-[3.412px]">
                                        <span className="flex items-center gap-[6.825px]">
                                            <span className={nameClassName}>{trainerUser.center_user.name}</span>
                                            <span className={`flex h-[27px] flex-none items-center rounded-[6.825px] px-[8px] font-semibold whitespace-nowrap ${labelSmallClassName} ${statusBadgeClassNames[trainerUser.status]}`}>{FormatUserStatus[trainerUser.status]}</span>
                                        </span>
                                        <span className={`min-h-[var(--prot-bodysmall-lineheight)] truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{getTrainerUserDetail(trainerUser, trainerUserDetailSeparator)}</span>
                                    </span>
                                    {chevronIcon}
                                </button>
                            </li>
                        )}/>
                    )}
                    {isLoaded && <li className="flex-none"><InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/></li>}
                </ul>
            </div>
        </SidePanel>
    );
}
