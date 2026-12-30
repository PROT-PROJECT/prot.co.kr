'use client';

import {showToast} from "@/lib/util/toast";
import OwnerSortLabel, {getSortParam} from "@/components/owner/OwnerSortLabel";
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

// 공지·이벤트 목록 카드(분류 탭, 제목 검색, 정렬, 게시글 표, 페이지 번호). Figma 공지 이벤트01(1:13819), 다크(31:36597)
// 분류 탭, 검색어, 페이지는 주소(?tab=, ?word=, ?page=)에 둬서 뒤로가기, 새로고침에도 남는다 (13 화면별 API 116)
//   탭 건수: GET /api/owner/notices/summary (숫자 카드와 같은 쿼리). 분류 탭은 공지사항, 이벤트 → type, 임시저장 → status DRAFT 로 바꿔 보낸다
//   표: GET /api/owner/notices (탭 값, word, page. 10개씩, 작성 최근순). 마지막 페이지는 meta.last_page 다
//   받기 전과 탭, 검색어, 페이지를 바꿔 새로 받는 동안에는 탭 숫자, 표 행, 건수 글자 자리에 스켈레톤을 둔다. 받지 못하면 그 자리를 비운다
//   주소에 없는 탭 값은 전체, 1보다 작은 페이지는 1 로 본다. 마지막 페이지의 마지막 글을 지워 그 페이지가 비면(주소로 마지막보다 큰 페이지를 연 경우도) 마지막 페이지로 옮긴다
// 분류 탭은 Figma 에 고른 모습(전체)과 고르지 않은 모습이 있어 눌러 고를 수 있게 한다
//   Figma 탭은 글자마다 양옆 간격이 달라서 첫 탭 값(안쪽 여백 9.836px, 탭 사이 3.16px)으로 맞췄다. 탭 묶음이 Figma 보다 4px 정도 넓다
// 정렬 메뉴는 Figma 13 의 항목이고 서버 sort 를 쓴다. 바꾸면 첫 페이지로 간다
// 행 값: 분류 뱃지('공지', '이벤트'), 제목 앞 압정은 상단 배너 글(is_banner), 이벤트 기간 줄 '기간 05.18 – 06.30'(started_on, ended_on 가운데 있는 것만),
//   노출 대상(여럿이면 쉼표로 잇는다), 작성자 '{이름} 대표', 게시일 published_at '2026.05.20'(임시저장처럼 없으면 '—'), 상태 뱃지, 조회수
// 행 연필 아이콘은 게시글 수정(/owner/notices/{id}/edit)으로 간다. Figma 연결은 없고 화면과 경로 표의 경로로 건다
// 행 휴지통은 확인 화면이 Figma 에 없지만 공용 확인 모달로 한 번 묻고 지운다 (DELETE /api/owner/notices/{id}, 사용자 지시 12-01). 지우면 표, 탭 건수, 숫자 카드를 다시 받는다
// 제목은 길면 한 줄에서 말줄임한다 (Figma Table 컴포넌트 설명에 긴 글자 처리가 없다)
// 표 행끼리 다르게 그린 것
//   기간 줄이 있는 행: 높이가 63.41px, 61.7px 로 달라 첫 행(여름맞이 PT) 값으로 맞춘다
//   노출 대상 글자: 행마다 세로 자리가 달라(가운데보다 0.2 ~ 3.9px 아래) 작성자 칸과 같은 자리(가운데보다 1.13px 아래)로 맞춘다
// Figma 표는 노출 대상 머리 글자를 첫 행 안에 겹쳐 그렸고 제목 머리 칸이 노출 대상 칸까지 덮는다. 노출 대상을 따로 머리 칸으로 그린다

// 분류 탭. 전체는 주소에 값을 두지 않고, 다른 탭은 주소에 백엔드 값(NOTICE, EVENT, DRAFT)을 둔다. params 는 그 탭이 목록 조회에 더하는 값, getCount 는 탭 숫자다
const tabs = [
    {key: '', label: '전체', params: {}, getCount: summary => summary.total_count},
    {key: NoticeType.NOTICE, label: FormatNoticeType[NoticeType.NOTICE], params: {type: NoticeType.NOTICE}, getCount: summary => summary.notice_count},
    {key: NoticeType.EVENT, label: FormatNoticeType[NoticeType.EVENT], params: {type: NoticeType.EVENT}, getCount: summary => summary.event_count},
    {key: NoticeStatus.DRAFT, label: FormatNoticeStatus[NoticeStatus.DRAFT], params: {status: NoticeStatus.DRAFT}, getCount: summary => summary.draft_count},
];

// 제목 검색어 최대 길이 (서버 word max:500)
const titleSearchWordMaxLength = 500;

// 뱃지 색. 다크 시안은 바탕이 대부분 surface/elevated 이고 점이 브랜드 색이다
// 게시중(success), 이벤트와 임시저장(warning)은 다른 대표 웹 표와 같은 색(badgeTones)이고, 공지와 예약(brand), 종료(muted)는 이 화면에만 있다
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

// 분류 뱃지 문구는 Figma 의 짧은 문구다 (분류 이름 FormatNoticeType 은 '공지사항')
const typeBadges = {
    [NoticeType.NOTICE]: {label: '공지', tone: noticeBadgeTones.brand},
    [NoticeType.EVENT]: {label: '이벤트', tone: badgeTones.warning},
};

// 게시 상태 뱃지 색. 관리자 공지와 이벤트 목록도 같은 색을 쓴다
export const noticeStatusBadgeTones = {
    [NoticeStatus.PUBLISHED]: badgeTones.success,
    [NoticeStatus.SCHEDULED]: noticeBadgeTones.brand,
    [NoticeStatus.ENDED]: noticeBadgeTones.muted,
    [NoticeStatus.DRAFT]: badgeTones.warning,
};

// 한 페이지 행 수 (서버 기본 10). 받기 전 스켈레톤 행 수도 같다
const skeletonRowCount = 10;

// 표 칸 (카드 테두리 안쪽 기준). Figma 1440 화면에서 분류 96.69px, 제목 410.88px, 노출 대상 114.71px, 작성자 113.34px, 게시일 112.56px, 상태 107.99px, 조회수 79.04px, 버튼 105.92px
// 제목, 노출 대상, 작성자 칸은 화면 폭을 따라 같은 비율로 늘고 준다. 뱃지, 날짜, 숫자, 버튼 칸은 폭을 고정한다
const columnsClassName = 'grid grid-cols-[96.69px_minmax(0,410.88fr)_minmax(0,114.71fr)_minmax(0,113.34fr)_112.56px_107.99px_79.04px_105.92px]';

const rowClassName = `min-h-[56.56px] items-center border-b-[0.819px] ${borderColorClassName} ${columnsClassName}`;

// 머리 칸 글자
const headerLabelClassName = `mt-[9.01px] ${tableHeaderLabelClassName}`;

// 행의 보통 글자 (노출 대상, 작성자, 게시일). 행 가운데보다 1.13px 아래에 있다
const cellTextClassName = `relative top-[1.13px] min-w-0 truncate pl-[16px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

// 분류, 상태 뱃지 (Figma 데이터 칸). 행 가운데보다 2.08px 아래에 있다
// Figma 뱃지는 글자 오른쪽 여백이 글자 수마다 달라(두 글자 5.625px, 세 글자 3.925px, 네 글자 3.239px) 글자가 뱃지 끝에 붙어보여서 왼쪽과 같은 8px 로 둔다 (사용자 지시 12-01)
const badgeClassName = `relative top-[2.08px] flex h-[19.145px] w-fit items-start gap-[4.979px] rounded-[var(--prot-shared-cornerradius-8-597907066345215,8.598px)] px-[8px] font-bold whitespace-nowrap ${captionClassName}`;

// 행 아이콘 버튼 (PROT / Icon Button Kind=Icon Button 43, 44)
const rowIconButtonClassName = `flex size-[27.986px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-11-463875770568848,11.464px)] border-[1.433px] disabled:cursor-default ${borderColorClassName} ${surfaceClassName}`;

const renderBadge = (label, tone) => (
    <span className={`${badgeClassName} ${tone.className}`}>
        <span className={`mt-[7.07px] size-[5.001px] flex-none rounded-[var(--prot-shared-cornerradius-2-507722854614258,2.508px)] ${tone.dotClassName}`}/>
        {label}
    </span>
);

// 이벤트 기간 줄 '기간 05.18 – 06.30'. 시작일, 끝일 가운데 있는 것만 쓰고('기간 05.18 –', '기간 – 06.30'), 둘 다 없으면 null 이다
const formatNoticePeriod = (notice) => {
    if (notice.started_on === null && notice.ended_on === null) return null;
    const dates = [notice.started_on, notice.ended_on].map(date => (date === null ? null : formatDate(date, '.').slice(5)));

    return ['기간', dates[0], '–', dates[1]].filter(part => part !== null).join(' ');
};

const sortOptions = [{value: '', label: '최신순'}, {value: 'oldest', label: '오래된순'}, {value: 'views', label: '조회수순'}];

export default function NoticeBoard({className = ''}) {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({tab: '', sort: '', page: 1});
    const queryClient = useQueryClient();

    // 주소에 없는 탭 값이 들어오면 전체를 고른다
    const selectedTab = tabs.find(tab => tab.key === form.tab) ?? tabs[0];
    const page = Math.max(form.page, 1);
    const listParams = {...selectedTab.params, word: form.word, sort: getSortParam(sortOptions, form.sort), page};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const summaryQuery = useOwnerNoticeSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'notices', 'list', listParams],
        queryFn: () => ownerNoticesApi.index(listParams).then(response => response.data),
    });
    // 마지막 페이지보다 뒤 페이지라 비었으면 마지막 페이지로 옮기는 동안 스켈레톤을 둔다
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 탭, 검색어, 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const notices = listQuery.data === undefined ? null : listQuery.data.data;

    const deleteMutation = useMutation({
        mutationFn: (noticeId) => ownerNoticesApi.destroy(noticeId),
        onSuccess: () => {
            showToast('게시글을 삭제했습니다.');
            return queryClient.invalidateQueries({queryKey: ['owner', 'notices']});
        },
    });

    // 지우기 전에 공용 확인 모달로 한 번 묻는다. 확인 화면은 Figma 에 없다 (사용자 지시 12-01)
    const confirmDelete = async (noticeId) => {
        const isConfirmed = await showConfirm(NOTICE_DELETE_CONFIRM);

        if (isConfirmed) deleteMutation.mutate(noticeId);
    };

    const selectTab = tabKey => {
        setForm({tab: tabKey, page: 1});
    };

    return (
        // 카드. 다크 시안은 그림자가 없다
        <section aria-label="게시글 목록" className={`rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] drop-shadow-[0px_1.433px_1.433px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName} ${className}`}>
            {/* 도구 줄. 다크 시안은 아래 선이 border/control 이다 */}
            <div className="flex h-[66.11px] items-start justify-between gap-[12px] border-b-[0.819px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[19.28px] pl-[19.25px] dark:border-[var(--prot-dark-border-control)]">
                {/* 분류 탭. 고른 탭만 흰 칸으로 감싼다. Figma 수정본은 탭 글자가 모두 Label small SemiBold(12px)이고 고른 탭 안쪽 여백이 8px 다 */}
                {/* 고르지 않은 탭 글자 사이가 탭마다 달라 첫 두 탭 글자 사이(24.67px)로 맞췄다 (12-10 대조) */}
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
                                {/* 건수를 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 탭 이름만 둔다 */}
                                {summaryQuery.isLoading && <>{tab.label}<CountSkeleton/></>}
                                {!summaryQuery.isLoading && (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`)}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-[15.12px] flex min-w-0 items-center gap-[10px]">
                    {/* 제목 검색 (PROT / Search Kind=Search 4). 검색 화면이 Figma 에 없어 입력칸으로 두고 Enter 로 검색어를 주소에 남긴다. 서버 규칙(word max 500)까지 쓴다 */}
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
                    {/* 정렬 (PROT / Badge Kind=Badge 7). Figma 수정본은 글자가 Label small SemiBold(12px), 높이 36.87px, 양옆 여백 12.5px 다 (12-10 대조) */}
                    <OwnerSortLabel options={sortOptions} value={form.sort} onChange={sort => setForm({sort, page: 1})} shapeClassName="h-[36.87px] gap-[6px] rounded-[var(--prot-shared-cornerradius-14-32984447479248,14.33px)] border-[1.433px] px-[12.5px]"/>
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

                            {/* 기간 줄이 있으면 두 줄 묶음이 행 높이(63.41px)를 정하고, 없으면 제목 글자가 행 가운데보다 0.59px 위에 있다 */}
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

            {/* 건수와 페이지 번호. 페이지 번호는 카드 가운데, 건수 글자는 그보다 5px 아래에 있다. 받기 전에는 건수 글자 자리에 스켈레톤을 둔다 */}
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
