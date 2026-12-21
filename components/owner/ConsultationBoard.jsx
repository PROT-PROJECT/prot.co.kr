'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerPagination from "@/components/owner/OwnerPagination";
import OwnerSortLabel from "@/components/owner/OwnerSortLabel";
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

const views = {
    list: '',
    calendar: 'calendar',
};

const tabs = [
    {key: '', label: '전체', params: {}, getCount: counts => counts.total},
    {key: 'unanswered', label: '미응답', params: {status: ConsultationStatus.PENDING}, getCount: counts => counts.statuses[ConsultationStatus.PENDING]},
    {key: 'membership', label: FormatConsultationPurpose[ConsultationPurpose.MEMBERSHIP], params: {purpose: ConsultationPurpose.MEMBERSHIP}, getCount: counts => counts.purposes[ConsultationPurpose.MEMBERSHIP]},
    {key: 'pt', label: FormatConsultationPurpose[ConsultationPurpose.PT], params: {purpose: ConsultationPurpose.PT}, getCount: counts => counts.purposes[ConsultationPurpose.PT]},
];

const periodPresetKeys = ['all', 'this_month', 'last_month', 'last_7_days', 'last_30_days'];

export default function ConsultationBoard() {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({view: views.list, tab: '', page: 1, week: '', ...getInitialPeriodForm(periodPresetKeys)});
    const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
    const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
    const [selectedConsultation, setSelectedConsultation] = useState(null);
    const isCalendar = form.view === views.calendar;
    const selectedTab = tabs.find(tab => tab.key === form.tab) ?? tabs[0];
    const page = Math.max(form.page, 1);
    const weekRange = getWeekRange(form.week);
    const periodRange = getSelectedPeriod(form, formatDate(new Date()), periodPresetKeys).range ?? {};

    const countsParams = isCalendar ? {word: form.word} : {word: form.word, ...periodRange};
    const countsQuery = useQuery({
        queryKey: ['owner', 'consultations', 'counts', countsParams],
        queryFn: () => ownerConsultationsApi.counts(countsParams).then(response => response.data.data),
    });
    const isCountsLoading = countsQuery.isLoading || countsQuery.isPlaceholderData;
    const listParams = {...selectedTab.params, word: form.word, ...periodRange, page};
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
            <section aria-label="상담 신청 내역" className={`mt-[5.44px] mr-[27px] ml-[28px] ${cardClassName}`}>
                <div className="flex flex-wrap items-start justify-between gap-x-[12px] gap-y-[10px] pt-[15.75px] pr-[19.86px] pl-[18.67px]">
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
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search}/>
                        {!isCalendar && <OwnerSortLabel>최신순 ↓</OwnerSortLabel>}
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

            {!isCalendar && (
                <OwnerPagination className="mt-[16px]" page={page} lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1} onChangePage={nextPage => setForm({page: nextPage})}/>
            )}

            <ConsultationTimeModal isOpen={isTimeModalOpen} onClose={() => setIsTimeModalOpen(false)}/>
            <ConsultationDetailPanel consultation={selectedConsultation} isOpen={isDetailPanelOpen} onClose={() => setIsDetailPanelOpen(false)}/>
        </>
    );
}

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
