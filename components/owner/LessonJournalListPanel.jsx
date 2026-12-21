'use client';

import {useId} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {JournalRow, JournalRowSkeleton, journalRowListClassName} from "@/components/owner/LessonJournalRow";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const skeletonRowCount = 6;

export default function LessonJournalListPanel({isOpen, onClose, onSelectJournal}) {
    const titleId = useId();
    const journalsQuery = useInfiniteQuery({
        queryKey: ['owner', 'dashboard', 'lesson-journals', 'all'],
        queryFn: ({pageParam}) => ownerDashboardApi.lessonJournals({page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen,
    });
    const journals = journalsQuery.data;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="수업 일지" onBack={onClose}/>
                <p className={`mt-[24px] pl-[11.374px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>트레이너가 앱에서 작성한 일지</p>

                <ul aria-busy={journalsQuery.isLoading} className={`mt-[12px] ${journalRowListClassName}`}>
                    {journalsQuery.isLoading && Array.from({length: skeletonRowCount}, (_, index) => <JournalRowSkeleton key={index}/>)}
                    {journals !== undefined && getTotal(journals) === 0 && <li><EmptyNotice className="pl-[11.374px]">아직 작성된 수업 일지가 없어요</EmptyNotice></li>}
                    {journals !== undefined && <InfiniteList data={journals} renderer={journal => <JournalRow key={journal.id} journal={journal} onSelect={onSelectJournal}/>}/>}
                    {journals !== undefined && <li><InfinitePagination hasNextPage={journalsQuery.hasNextPage} isFetchingNextPage={journalsQuery.isFetchingNextPage} fetchNextPage={journalsQuery.fetchNextPage}/></li>}
                </ul>
            </div>
        </SidePanel>
    );
}
