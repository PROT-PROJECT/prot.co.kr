'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import LessonJournalPanel from "@/components/owner/LessonJournalPanel";
import LessonJournalListPanel from "@/components/owner/LessonJournalListPanel";
import {JournalRow, JournalRowSkeleton, journalRowListClassName} from "@/components/owner/LessonJournalRow";
import {bodySmallClassName, cardClassName} from "@/components/owner/ownerClassNames";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";

const dashboardCardClassName = `flex min-w-0 flex-col px-[19.67px] pt-[16.67px] pb-[19.66px] ${cardClassName}`;

const journalRowCount = 4;

export default function DashboardJournalCard() {
    const [isListOpen, setIsListOpen] = useState(false);
    const [selectedLessonId, setSelectedLessonId] = useState(null);
    const [isJournalOpen, setIsJournalOpen] = useState(false);

    const {data: journals, isLoading} = useQuery({
        queryKey: ['owner', 'dashboard', 'lesson-journals'],
        queryFn: () => ownerDashboardApi.lessonJournals({per_page: journalRowCount}).then(response => response.data.data),
    });

    const openJournal = (journal) => {
        setSelectedLessonId(journal.lesson_id);
        setIsJournalOpen(true);
    };

    return (
        <>
            <section className={dashboardCardClassName}>
                <DashboardCardHeader title="방금 작성된 수업 일지" subtitle="트레이너가 앱에서 작성한 일지" onShowAll={() => setIsListOpen(true)}/>

                {isLoading && (
                    <ul aria-busy="true" className={`mt-[5.33px] ${journalRowListClassName}`}>
                        {Array.from({length: journalRowCount}, (_, index) => <JournalRowSkeleton key={index}/>)}
                    </ul>
                )}
                {journals !== undefined && journals.length === 0 && <EmptyNotice className="mt-[16px]">아직 작성된 수업 일지가 없어요</EmptyNotice>}
                {journals !== undefined && journals.length > 0 && (
                    <ul className={`mt-[5.33px] ${journalRowListClassName}`}>
                        {journals.map(journal => <JournalRow key={journal.id} journal={journal} onSelect={openJournal}/>)}
                    </ul>
                )}
            </section>

            <LessonJournalListPanel isOpen={isListOpen} onClose={() => setIsListOpen(false)} onSelectJournal={openJournal}/>
            <LessonJournalPanel
                isOpen={isJournalOpen}
                onClose={() => setIsJournalOpen(false)}
                lessonId={selectedLessonId}
                closeOnDimClick
                dimClassName={isListOpen ? 'bg-transparent' : 'bg-[rgba(0,0,0,0.45)]'}
            />
        </>
    );
}

function DashboardCardHeader({title, subtitle, onShowAll}) {
    return (
        <div className="flex items-start">
            <div className="min-w-0 flex-1 pr-[12px]">
                <h2 className="truncate text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h2>
                <p className={`mt-[3px] truncate ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{subtitle}</p>
            </div>
            <button type="button" aria-haspopup="dialog" onClick={onShowAll} className={`mt-[10px] mr-[-4.98px] flex-none cursor-pointer ${bodySmallClassName} font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                전체 →
            </button>
        </div>
    );
}
