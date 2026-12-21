'use client';

import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import UserStatusBadge from "@/components/trainer/UserStatusBadge";
import Skeleton from "@/components/app/Skeleton";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";
import {bodySmallClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {FormatUserStatus, TrainerUserStatusValues} from "@/enums/statuses";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {getNextPageParam, getTotal, getTrainerUserDetail} from "@/lib/util/utils";
import useDragScroll from "@/hooks/useDragScroll";

const statusKeys = ['', ...TrainerUserStatusValues];

function ChipLabel({statusKey, countPage, isLoading}) {
    const label = statusKey === '' ? '전체' : FormatUserStatus[statusKey];
    if (isLoading) {
        return (
            <>
                {label}
                <Skeleton className="my-[2px] ml-[4px] h-[12px] w-[12px] rounded-[4px]"/>
            </>
        );
    }
    if (countPage === null) return label;

    return `${label} ${statusKey === '' ? countPage.total_count : countPage.status_counts[statusKey]}`;
}

const trainerUserDetailSeparator = ' / ';

const chipClassName = 'flex h-[33px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const userListClassName = 'mt-[8px] flex flex-col gap-[8px] px-[20px]';

const userCardClassName = `flex items-center gap-[12px] p-[13.667px] ${cardClassName}`;

function UserRowSkeleton() {
    return (
        <li className={userCardClassName}>
            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="flex items-center gap-[6px]">
                    <Skeleton className="my-[3px] h-[14px] w-[48px] rounded-[4px]"/>
                    <Skeleton className="h-[24px] w-[46px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                </span>
                <Skeleton className="my-[3px] h-[14px] w-[72px] rounded-[4px]"/>
            </span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </li>
    );
}

export default function UserBoard() {
    const dragScrollRef = useDragScroll();

    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({status: '', word: ''}, {closeKeyboardOnSearch: true});
    const selectedStatus = statusKeys.includes(form.status) ? form.status : '';
    const params = {...form, status: selectedStatus};
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'users', params],
        queryFn: ({pageParam}) => trainerUsersApi.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData,
    });
    const isFirstLoading = !isChecked || (hasCenter && data === undefined && !isError);
    const isListLoading = isFirstLoading || (hasCenter && isPlaceholderData);
    const countPage = hasCenter && data !== undefined ? data.pages[0] : null;

    return (
        <>
            <form role="search" onSubmit={search} className="mx-[20px] mt-[8px]">
                <label className="flex h-[48px] w-full items-center gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[17.667px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                    <input
                        type="text"
                        enterKeyHint="search"
                        value={searchTerm}
                        onChange={onWordChange}
                        maxLength={NAME_SEARCH_WORD_MAX_LENGTH}
                        placeholder="이름 검색"
                        aria-label="이름 검색"
                        className={`min-w-0 flex-1 bg-transparent font-medium text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${primaryTextClassName}`}
                    />
                </label>
            </form>

            <div ref={dragScrollRef} aria-busy={isFirstLoading || undefined} className="mt-[8px] flex gap-[6px] overflow-x-auto px-[20px] pt-[6px] scrollbar-hidden">
                {statusKeys.map(statusKey => {
                    const isSelected = statusKey === selectedStatus;
                    return (
                        <button key={statusKey} type="button" aria-pressed={isSelected} onClick={() => setForm({status: statusKey})} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                            <ChipLabel statusKey={statusKey} countPage={countPage} isLoading={isFirstLoading}/>
                        </button>
                    );
                })}
            </div>

            <div className={`mx-[20px] mt-[8px] flex items-start justify-between gap-[12px] px-[4px] pt-[6px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                {isListLoading ? <Skeleton className="my-[3px] h-[14px] w-[40px] rounded-[4px]"/> : <span className="whitespace-nowrap">{countPage === null ? '' : `총 ${getTotal(data)}명`}</span>}
                <span className="whitespace-nowrap">최근활동순</span>
            </div>

            {isListLoading && (
                <ul aria-busy="true" className={userListClassName}>
                    {[1, 2, 3, 4].map(key => <UserRowSkeleton key={key}/>)}
                </ul>
            )}

            {isChecked && !hasCenter && <NoCenterNotice className="mt-[8px] px-[24px]"/>}

            {!isListLoading && hasCenter && data !== undefined && getTotal(data) === 0 && <EmptyNotice className="mt-[8px] px-[24px]">회원이 없어요</EmptyNotice>}

            {!isListLoading && hasCenter && data !== undefined && getTotal(data) > 0 && (
            <>
            <ul className={userListClassName}>
                <InfiniteList data={data} renderer={trainerUser => {
                    return (
                        <li key={trainerUser.id}>
                            <Link href={`/trainer/users/${trainerUser.center_user_id}`} className={`cursor-pointer ${userCardClassName}`}>
                                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                    <span className="flex items-center gap-[6px]">
                                        <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{trainerUser.center_user.name}</span>
                                        <UserStatusBadge status={trainerUser.status}/>
                                    </span>
                                    <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{getTrainerUserDetail(trainerUser, trainerUserDetailSeparator) || '\u00a0'}</span>
                                </span>
                                <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                            </Link>
                        </li>
                    );
                }}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            </>
            )}
        </>
    );
}
