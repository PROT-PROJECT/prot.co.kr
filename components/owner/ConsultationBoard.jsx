'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerPagination from "@/components/owner/OwnerPagination";
import OwnerSortLabel, {getSortParam} from "@/components/owner/OwnerSortLabel";
import ConsultationList from "@/components/owner/ConsultationList";
import ConsultationCalendar, {getWeekRange} from "@/components/owner/ConsultationCalendar";
import ConsultationTimeModal from "@/components/owner/ConsultationTimeModal";
import ConsultationDetailPanel from "@/components/owner/ConsultationDetailPanel";
import PeriodRangeFilter, {getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import ownerConsultationsApi from "@/lib/api/owner/ownerConsultationsApi";
import {ConsultationStatus} from "@/enums/statuses";
import {ConsultationPurpose, FormatConsultationPurpose} from "@/enums/types";
import {borderColorClassName, cardClassName, labelSmallClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import {formatDate} from "@/lib/util/utils";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";

// 회원 상담 신청 내역 카드(분류 탭, 보기 전환, 검색, 정렬, 상담 시간 설정)와 페이지 번호, 띄우는 모달과 패널
// Figma 회원 상담 신청 내역01_리스트(1:730), 02_캘린더(1:1022), 다크(31:32995, 31:33287)
// 목록과 캘린더는 같은 화면의 다른 보기다. 카드 왼쪽 위 아이콘 버튼(목록 view_agenda, 캘린더 window)으로 바꾸고, 보기는 주소(?view=calendar)에 둔다
//   Figma 는 이 아이콘 버튼에 설정 화면 이동(1:14584)을 걸었는데, 보기마다 아이콘이 달라 보기 전환 버튼으로 두었다. 설정은 머리줄 설정 버튼으로 간다
// 분류 탭, 검색어, 페이지, 캘린더 주, 기간은 주소(?tab=, ?word=, ?page=, ?week=, ?period=, ?started_at=, ?ended_at=)에 둬서 뒤로가기, 새로고침에도 남는다 (05 화면별 API 101, 102)
//   주소에 없는 탭 값은 전체, 1보다 작은 페이지는 1, 날짜가 아닌 주는 오늘이 든 주로 본다
//   기간은 제목 오른쪽 기간 버튼과 기간 목록 버튼(ConsultationPeriodFilter)으로 고르고 신청일 기준이다. 처음은 전체(거르지 않음)다 (대표-4, 사용자 지시 12-10)
//     캘린더 보기는 방문 일시로 주를 넘겨 보는 화면이라 기간을 쓰지 않고 기간 버튼도 숨긴다. 목록으로 돌아오면 주소에 남은 기간으로 다시 거른다
//   탭 숫자: GET /api/owner/consultations/counts (검색어와 기간으로 거른 건수. 캘린더 보기는 검색어만). 분류 탭은 미응답 → status PENDING, 회원권 등록 → purpose MEMBERSHIP, PT 등록 → purpose PT 로 바꿔 보낸다
//   목록: GET /api/owner/consultations (탭 값, word, started_at, ended_at, page. 10개씩). 마지막 페이지는 meta.last_page 다
//     마지막 페이지의 마지막 건을 처리해 그 페이지가 비면(주소로 마지막보다 큰 페이지를 연 경우도) 마지막 페이지로 옮긴다
//   캘린더: GET /api/owner/consultations/calendar (탭 값, word, 고른 주의 월 ~ 일). 페이지가 없어 페이지 번호를 그리지 않는다
//   받기 전과 탭, 검색어, 페이지, 주, 기간을 바꿔 새로 받는 동안 탭 숫자와 목록, 캘린더 자리에 스켈레톤을 둔다
//   받지 못하면 탭 숫자, 목록, 캘린더 자리를 비운다 (불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다)
// 정렬(최신순)은 목록 보기에만 있고 서버 sort 를 쓴다. 바꾸면 첫 페이지로 간다
// 목록 행, 캘린더 칸을 누르면 그 상담 신청을 상담 신청 확인 패널로 띄운다

const views = {
    list: '',
    calendar: 'calendar',
};

// 분류 탭. 전체는 주소에 값을 두지 않는다. params 는 그 탭이 목록, 캘린더 조회에 더하는 값, getCount 는 탭 숫자다
const tabs = [
    {key: '', label: '전체', params: {}, getCount: counts => counts.total},
    {key: 'unanswered', label: '미응답', params: {status: ConsultationStatus.PENDING}, getCount: counts => counts.statuses[ConsultationStatus.PENDING]},
    {key: 'membership', label: FormatConsultationPurpose[ConsultationPurpose.MEMBERSHIP], params: {purpose: ConsultationPurpose.MEMBERSHIP}, getCount: counts => counts.purposes[ConsultationPurpose.MEMBERSHIP]},
    {key: 'pt', label: FormatConsultationPurpose[ConsultationPurpose.PT], params: {purpose: ConsultationPurpose.PT}, getCount: counts => counts.purposes[ConsultationPurpose.PT]},
];

// 기간 목록 (첫 값이 처음 값이다). 전체는 기간으로 거르지 않는다
const periodPresetKeys = ['all', 'this_month', 'last_month', 'last_7_days', 'last_30_days'];

const sortOptions = [
    {value: '', label: '신청 최신순', text: '최신순 ↓'},
    {value: 'oldest', label: '오래된순'},
    {value: 'visit', label: '방문 희망일순'},
];

export default function ConsultationBoard() {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({view: views.list, tab: '', sort: '', page: 1, week: '', ...getInitialPeriodForm(periodPresetKeys)});
    const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
    const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
    // 패널에 띄운 상담 신청. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [selectedConsultation, setSelectedConsultation] = useState(null);
    const isCalendar = form.view === views.calendar;
    // 주소에 없는 탭 값이 들어오면 전체를 고른다
    const selectedTab = tabs.find(tab => tab.key === form.tab) ?? tabs[0];
    const page = Math.max(form.page, 1);
    const weekRange = getWeekRange(form.week);
    const periodRange = getSelectedPeriod(form, formatDate(new Date()), periodPresetKeys).range ?? {};

    // 대표 웹 QueryProvider 는 새로 받는 동안 이전 값을 그대로 둔다(keepPreviousData). 그동안은 받기 전과 같이 스켈레톤을 둔다
    const countsParams = isCalendar ? {word: form.word} : {word: form.word, ...periodRange};
    const countsQuery = useQuery({
        queryKey: ['owner', 'consultations', 'counts', countsParams],
        queryFn: () => ownerConsultationsApi.counts(countsParams).then(response => response.data.data),
    });
    const isCountsLoading = countsQuery.isLoading || countsQuery.isPlaceholderData;
    const listParams = {...selectedTab.params, word: form.word, ...periodRange, sort: getSortParam(sortOptions, form.sort), page};
    const listQuery = useQuery({
        queryKey: ['owner', 'consultations', 'list', listParams],
        queryFn: () => ownerConsultationsApi.index(listParams).then(response => response.data),
        enabled: !isCalendar,
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const calendarParams = {...selectedTab.params, word: form.word, started_at: weekRange.startedAt, ended_at: weekRange.endedAt};
    const calendarQuery = useQuery({
        queryKey: ['owner', 'consultations', 'calendar', calendarParams],
        queryFn: () => ownerConsultationsApi.calendar(calendarParams).then(response => response.data.data),
        enabled: isCalendar,
    });

    const toggleView = () => {
        setForm({view: isCalendar ? views.list : views.calendar});
    };

    const selectTab = tabKey => {
        setForm({tab: tabKey, page: 1});
    };

    const openDetailPanel = consultation => {
        setSelectedConsultation(consultation);
        setIsDetailPanelOpen(true);
    };

    return (
        <>
            {/* 카드. 다크 시안은 그림자가 없다 */}
            <section aria-label="상담 신청 내역" className={`mt-[5.44px] mr-[27px] ml-[28px] ${cardClassName}`}>
                {/* 창이 좁아(약 1170px 아래) 툴바가 카드보다 넓어지면 [상담 시간 설정] 이 카드 밖으로 나가서 보기 전환, 검색, 정렬, [상담 시간 설정] 을 다음 줄 오른쪽으로 내린다 (사용자 지시 12-01) */}
                <div className="flex flex-wrap items-start justify-between gap-x-[12px] gap-y-[10px] pt-[15.75px] pr-[19.86px] pl-[18.67px]">
                    {/* 분류 탭. 고른 탭만 흰 칸으로 감싼다 (회원, 트레이너 관리와 같은 OwnerStatusTabs) */}
                    {/* Figma 는 고르지 않은 탭을 안쪽 여백 없이 16px 간격으로 그려 마지막 탭 글자가 회색 바탕 오른쪽 끝에 붙어 보였다 */}
                    {/*   모든 탭에 고른 탭과 같은 안쪽 여백(수정본 8px)을 주고 탭 사이 간격은 없앤다 (사용자 지시 11-30). 탭을 바꿔도 글자 자리가 움직이지 않고, 탭 묶음 폭이 Figma 수정본(274px)과 같다 */}
                    {/* 숫자를 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 탭 이름만 둔다 */}
                    <OwnerStatusTabs
                        label="상담 신청 분류"
                        tabs={tabs.map(tab => ({
                            key: tab.key,
                            label: isCountsLoading ? <>{tab.label}<CountSkeleton/></> : (countsQuery.isSuccess ? `${tab.label} ${tab.getCount(countsQuery.data)}` : tab.label),
                        }))}
                        selectedKey={selectedTab.key}
                        onSelect={selectTab}
                        className="items-center p-[var(--prot-shared-paddingtop-4,4px)]"
                        tabClassName="gap-[4px] px-[8px]"
                    />

                    <div className="ml-auto flex flex-none items-center gap-[var(--prot-shared-itemspacing-6,6px)]">
                        {/* 보기 전환. PROT / Icon Button (Kind=Icon Button 48 목록, 57 캘린더). 지금 보기를 그린 아이콘이다 */}
                        {/* Figma 캘린더 보기는 이 버튼과 검색칸 사이가 8px 이다 (목록 6px) */}
                        <button
                            type="button"
                            aria-label={isCalendar ? '목록으로 보기' : '캘린더로 보기'}
                            onClick={toggleView}
                            className={`flex size-[34px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8-947368621826172,8.947px)] border-[0.895px] ${borderColorClassName} ${surfaceClassName} ${isCalendar ? 'mr-[2px]' : ''}`}
                        >
                            {isCalendar ? (
                                <ThemeImg key="window" className="size-[18px]" src="/images/owner-consultations/icon_window.svg" darkSrc="/images/owner-consultations/icon_window_dark.svg" width={18} height={18} alt=""/>
                            ) : (
                                <ThemeImg key="view_agenda" className="size-[18px]" src="/images/owner-consultations/icon_view_agenda.svg" darkSrc="/images/owner-consultations/icon_view_agenda_dark.svg" width={18} height={18} alt=""/>
                            )}
                        </button>
                        {/* 회원 이름으로 찾는다. 검색하면 첫 페이지로 간다 */}
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search}/>
                        {/* 정렬. 캘린더 보기에는 없다 */}
                        {!isCalendar && <OwnerSortLabel options={sortOptions} value={form.sort} onChange={sort => setForm({sort, page: 1})}/>}
                        {/* 상담 시간 설정. PROT / Badge (Kind=Primary, Size=Small). Figma 수정본은 글자가 Label small SemiBold(12px)이고 폭이 글자를 따른다 (89px, 테두리 포함 양옆 8px) */}
                        <button
                            type="button"
                            onClick={() => setIsTimeModalOpen(true)}
                            className={`flex h-[34px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] px-[7px] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelSmallClassName}`}
                        >
                            상담 시간 설정
                        </button>
                    </div>
                </div>

                {isCalendar ? (
                    <ConsultationCalendar
                        weekRange={weekRange}
                        consultations={calendarQuery.isSuccess ? calendarQuery.data : null}
                        isLoading={calendarQuery.isLoading || calendarQuery.isPlaceholderData}
                        onChangeWeek={week => setForm({week})}
                        onSelect={openDetailPanel}
                    />
                ) : (
                    <ConsultationList
                        consultations={listQuery.isSuccess ? listQuery.data.data : null}
                        isLoading={isListLoading}
                        isUnansweredTab={selectedTab.key === 'unanswered'}
                        onSelect={openDetailPanel}
                    />
                )}
            </section>

            {/* 캘린더는 주 단위로 모두 받아 페이지가 없다. 목록은 받기 전이나 한 페이지뿐이어도 1 페이지를 그린다 */}
            {!isCalendar && (
                <OwnerPagination className="mt-[16px]" page={page} lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1} onChangePage={nextPage => setForm({page: nextPage})}/>
            )}

            <ConsultationTimeModal isOpen={isTimeModalOpen} onClose={() => setIsTimeModalOpen(false)}/>
            <ConsultationDetailPanel consultation={selectedConsultation} isOpen={isDetailPanelOpen} onClose={() => setIsDetailPanelOpen(false)}/>
        </>
    );
}

// 제목 오른쪽 기간 버튼과 기간 목록 버튼. 목록의 기간(신청일)을 고르고, 바꾸면 첫 페이지로 간다. 캘린더 보기에서는 숨긴다
// 목록(ConsultationBoard)과 같은 주소 값(?view=, ?period=, ?started_at=, ?ended_at=, ?page=)을 읽고 쓴다
export function ConsultationPeriodFilter({className = ''}) {
    const {form, setForm} = useQueryForm({view: views.list, page: 1, ...getInitialPeriodForm(periodPresetKeys)});
    const today = formatDate(new Date());

    if (form.view === views.calendar) return null;

    return (
        <PeriodRangeFilter
            presetKeys={periodPresetKeys}
            selectedPeriod={getSelectedPeriod(form, today, periodPresetKeys)}
            today={today}
            onChange={period => setForm({...period, page: 1})}
            className={className}
        />
    );
}
