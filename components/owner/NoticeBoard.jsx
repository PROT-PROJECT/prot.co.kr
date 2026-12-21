'use client';

import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import useOwnerNoticeSummaryQuery from "@/hooks/useOwnerNoticeSummaryQuery";
import ownerNoticesApi from "@/lib/api/owner/ownerNoticesApi";
import {FormatNoticeStatus, NoticeStatus} from "@/enums/statuses";
import {FormatNoticeAudience, FormatNoticeType, NoticeType} from "@/enums/types";
import {EMPTY_CELL_LABEL, NOTICE_DELETE_CONFIRM} from "@/lib/util/constants";
import {formatDate, formatListCountLabel, formatNumber} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {
    badgeTones,
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

const tabs = [
    {key: '', label: '전체', params: {}, getCount: summary => summary.total_count},
    {key: NoticeType.NOTICE, label: FormatNoticeType[NoticeType.NOTICE], params: {type: NoticeType.NOTICE}, getCount: summary => summary.notice_count},
    {key: NoticeType.EVENT, label: FormatNoticeType[NoticeType.EVENT], params: {type: NoticeType.EVENT}, getCount: summary => summary.event_count},
    {key: NoticeStatus.DRAFT, label: FormatNoticeStatus[NoticeStatus.DRAFT], params: {status: NoticeStatus.DRAFT}, getCount: summary => summary.draft_count},
];

const titleSearchWordMaxLength = 500;

const noticeBadgeTones = {
    brand: {
        className: 'bg-[var(--prot-color-supporting-fdeae7)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
    muted: {
        className: 'bg-[var(--prot-color-supporting-f5f7fb)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]',
        dotClassName: 'bg-[var(--prot-color-text-secondary)] dark:bg-[var(--prot-dark-text-secondary)]',
    },
};

const typeBadges = {
    [NoticeType.NOTICE]: {label: '공지', tone: noticeBadgeTones.brand},
    [NoticeType.EVENT]: {label: '이벤트', tone: badgeTones.warning},
};

export const noticeStatusBadgeTones = {
    [NoticeStatus.PUBLISHED]: badgeTones.success,
    [NoticeStatus.SCHEDULED]: noticeBadgeTones.brand,
    [NoticeStatus.ENDED]: noticeBadgeTones.muted,
    [NoticeStatus.DRAFT]: badgeTones.warning,
};

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[96.69px_minmax(0,410.88fr)_minmax(0,114.71fr)_minmax(0,113.34fr)_112.56px_107.99px_79.04px_105.92px]';

const rowClassName = `min-h-[56.56px] items-center border-b-[0.819px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `mt-[9.01px] ${tableHeaderLabelClassName}`;

const cellTextClassName = `relative top-[1.13px] min-w-0 truncate pl-[16px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

const badgeClassName = `relative top-[2.08px] flex h-[19.145px] w-fit items-start gap-[4.979px] rounded-[var(--prot-shared-cornerradius-8-597907066345215,8.598px)] px-[8px] font-bold whitespace-nowrap ${captionClassName}`;

const rowIconButtonClassName = `flex size-[27.986px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-11-463875770568848,11.464px)] border-[1.433px] disabled:cursor-default ${borderColorClassName} ${surfaceClassName}`;

const renderBadge = (label, tone) => (
    <span className={`${badgeClassName} ${tone.className}`}>
        <span className={`mt-[7.07px] size-[5.001px] flex-none rounded-[var(--prot-shared-cornerradius-2-507722854614258,2.508px)] ${tone.dotClassName}`}/>
        {label}
    </span>
);

const formatNoticePeriod = (notice) => {
    if (notice.started_on === null && notice.ended_on === null) return null;
    const dates = [notice.started_on, notice.ended_on].map(date => (date === null ? null : formatDate(date, '.').slice(5)));

    return ['기간', dates[0], '–', dates[1]].filter(part => part !== null).join(' ');
};

export default function NoticeBoard({className = ''}) {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({tab: '', page: 1});
    const queryClient = useQueryClient();

    const selectedTab = tabs.find(tab => tab.key === form.tab) ?? tabs[0];
    const page = Math.max(form.page, 1);
    const listParams = {...selectedTab.params, word: form.word, page};

    const summaryQuery = useOwnerNoticeSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'notices', 'list', listParams],
        queryFn: () => ownerNoticesApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const notices = listQuery.data === undefined ? null : listQuery.data.data;

    const deleteMutation = useMutation({
        mutationFn: (noticeId) => ownerNoticesApi.destroy(noticeId),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['owner', 'notices']}),
    });

    const confirmDelete = async (noticeId) => {
        const isConfirmed = await showConfirm(NOTICE_DELETE_CONFIRM);

        if (isConfirmed) deleteMutation.mutate(noticeId);
    };

    const selectTab = tabKey => {
        setForm({tab: tabKey, page: 1});
    };

    return (
        <section aria-label="게시글 목록" className={`rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] drop-shadow-[0px_1.433px_1.433px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName} ${className}`}>
            <div className="flex h-[66.11px] items-start justify-between gap-[12px] border-b-[0.819px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[19.28px] pl-[19.25px] dark:border-[var(--prot-dark-border-control)]">
                <div role="tablist" aria-label="게시글 분류" className="mt-[14.69px] flex flex-none items-center gap-[8.67px] rounded-[var(--prot-shared-cornerradius-14-32984447479248,14.33px)] bg-[var(--prot-color-supporting-f5f7fb)] p-[4px] dark:bg-[var(--prot-dark-background-secondary)]">
                    {tabs.map(tab => {
                        const isSelected = tab.key === selectedTab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => selectTab(tab.key)}
                                className={`flex h-[26.854px] cursor-pointer items-center justify-center gap-[4px] rounded-[var(--prot-shared-cornerradius-10-030891418457031,10.031px)] px-[8px] font-semibold whitespace-nowrap ${labelSmallClassName} ${isSelected
                                    ? `bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.433px_1.433px_rgba(23,23,23,0.06)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none ${primaryTextClassName}`
                                    : secondaryTextClassName}`}
                            >
                                {summaryQuery.isLoading && <>{tab.label}<CountSkeleton/></>}
                                {!summaryQuery.isLoading && (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`)}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-[15.12px] flex min-w-0 items-center gap-[10px]">
                    <form role="search" onSubmit={search} className="flex h-[33.99px] w-[239.94px] min-w-0 shrink items-center rounded-[var(--prot-shared-cornerradius-12-896860122680664,12.897px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11.13px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <ThemeImg className="size-[17.998px] flex-none" src="/images/owner-nav/icon_search.svg" darkSrc="/images/owner-nav/icon_search_dark.svg" width={18} height={18} alt=""/>
                        <input
                            type="text"
                            name="word"
                            autoComplete="off"
                            enterKeyHint="search"
                            aria-label="제목 검색"
                            placeholder="제목 검색"
                            maxLength={titleSearchWordMaxLength}
                            value={searchTerm}
                            onChange={onWordChange}
                            className={`ml-[8px] h-[20px] min-w-0 flex-1 bg-transparent px-[2px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                        />
                    </form>
                    <span className={`flex h-[36.87px] flex-none items-center justify-center gap-[6px] rounded-[var(--prot-shared-cornerradius-14-32984447479248,14.33px)] border-[1.433px] px-[12.5px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
                        <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_sort.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
                        최신순
                    </span>
                </div>
            </div>

            <div role="table" aria-label="게시글" aria-busy={isListLoading}>
                <div role="row" className={`h-[37.415px] items-start border-b-[0.819px] ${borderColorClassName} ${columnsClassName}`}>
                    <span role="columnheader" className={`pl-[15.26px] ${headerLabelClassName}`}>분류</span>
                    <span role="columnheader" className={`pl-[16px] ${headerLabelClassName}`}>제목</span>
                    <span role="columnheader" className={`pl-[16px] ${headerLabelClassName}`}>노출 대상</span>
                    <span role="columnheader" className={`pl-[16px] ${headerLabelClassName}`}>작성자</span>
                    <span role="columnheader" className={`pl-[16px] ${headerLabelClassName}`}>게시일</span>
                    <span role="columnheader" className={`pl-[16.01px] ${headerLabelClassName}`}>상태</span>
                    <span role="columnheader" className={`pr-[15.71px] text-right ${headerLabelClassName}`}>조회수</span>
                    <span role="columnheader"><span className="sr-only">관리</span></span>
                </div>

                {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                    <div key={index} role="row" className={rowClassName}>
                        <span role="cell" className="pl-[15.26px]"><Skeleton className="h-[19.145px] w-[48px] rounded-[8.598px]"/></span>
                        <span role="cell" className="pl-[16px]"><Skeleton className="h-[14px] w-[70%] rounded-[4px]"/></span>
                        <span role="cell" className="pl-[16px]"><Skeleton className="h-[14px] w-[64px] rounded-[4px]"/></span>
                        <span role="cell" className="pl-[16px]"><Skeleton className="h-[14px] w-[64px] rounded-[4px]"/></span>
                        <span role="cell" className="pl-[16px]"><Skeleton className="h-[14px] w-[72px] rounded-[4px]"/></span>
                        <span role="cell" className="pl-[16.01px]"><Skeleton className="h-[19.145px] w-[56px] rounded-[8.598px]"/></span>
                        <span role="cell" className="flex justify-end pr-[16.48px]"><Skeleton className="h-[14px] w-[32px] rounded-[4px]"/></span>
                        <span role="cell"/>
                    </div>
                ))}

                {!isListLoading && notices !== null && notices.length === 0 && (
                    <EmptyNotice className="px-[19.25px] py-[20px]">{form.word === '' && selectedTab.key === '' ? '아직 작성한 게시글이 없어요' : '조건에 맞는 게시글이 없어요'}</EmptyNotice>
                )}

                {!isListLoading && notices !== null && notices.map(notice => {
                    const period = formatNoticePeriod(notice);
                    return (
                        <div key={notice.id} role="row" className={rowClassName}>
                            <span role="cell" className="min-w-0 pl-[15.26px]">{renderBadge(typeBadges[notice.type].label, typeBadges[notice.type].tone)}</span>

                            <span role="cell" className={`min-w-0 pl-[16px] ${period === null ? 'relative -top-[0.59px]' : 'pt-[12.99px] pb-[11.6px]'}`}>
                                <span className="flex items-start gap-[4px]">
                                    {notice.is_banner === 1 && (
                                        <ThemeImg className="mt-[4px] size-[14px] flex-none" src="/images/owner-notices/icon_pin.svg" darkSrc="/images/owner-notices/icon_pin_dark.svg" width={14} height={14} alt="상단 고정"/>
                                    )}
                                    <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{notice.title}</span>
                                </span>
                                {period !== null && (
                                    <span className={`block truncate font-normal ${captionClassName} ${tertiaryTextClassName}`}>{period}</span>
                                )}
                            </span>

                            <span role="cell" className={cellTextClassName}>{notice.audiences.map(audience => FormatNoticeAudience[audience]).join(', ')}</span>
                            <span role="cell" className={cellTextClassName}>{notice.owner.name} 대표</span>
                            <span role="cell" className={cellTextClassName}>{notice.published_at === null ? EMPTY_CELL_LABEL : formatDate(notice.published_at, '.')}</span>
                            <span role="cell" className="min-w-0 pl-[16.01px]">{renderBadge(FormatNoticeStatus[notice.status], noticeStatusBadgeTones[notice.status])}</span>
                            <span role="cell" className={`relative -top-[0.31px] min-w-0 truncate pr-[16.48px] text-right font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{formatNumber(notice.view_count)}</span>

                            <span role="cell" className="relative top-[0.4px] flex justify-end gap-[6px] pr-[15.29px]">
                                <Link href={`/owner/notices/${notice.id}/edit`} aria-label={`${notice.title} 수정`} className={rowIconButtonClassName}>
                                    <ThemeImg className="size-[14px]" src="/images/owner-notices/icon_edit.svg" darkSrc="/images/owner-notices/icon_edit_dark.svg" width={14} height={14} alt=""/>
                                </Link>
                                <button type="button" aria-label={`${notice.title} 삭제`} aria-haspopup="dialog" onClick={() => confirmDelete(notice.id)} disabled={deleteMutation.isPending} className={rowIconButtonClassName}>
                                    <ThemeImg className="size-[15.003px]" src="/images/owner-common/icon_delete.svg" darkSrc="/images/owner-common/icon_delete_dark.svg" width={15} height={15} alt=""/>
                                </button>
                            </span>
                        </div>
                    );
                })}
            </div>

            <OwnerListFooter
                countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '건'))}
                page={page}
                lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                onChangePage={nextPage => setForm({page: nextPage})}
                className="mt-[23.85px] pb-[22.57px]"
                countClassName="mt-[5.01px] pl-[19.25px]"
            />
        </section>
    );
}
