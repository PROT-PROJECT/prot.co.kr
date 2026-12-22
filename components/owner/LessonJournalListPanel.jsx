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

/*
 * 대표 웹 수업 일지 전체 패널. 대시보드 방금 작성된 수업 일지 카드의 전체 → 로 연다
 * Figma 에 갈 화면이 없어(12-10 확인) 정한 기본안이다 (사용자 지시 12-10, 정해야할것 대표-15)
 * 틀은 트레이너 관리의 회원 리스트 패널과 같다 (폭 443.59px, 바탕, 딤 rgba(0,0,0,0.45), 딤을 누르면 닫힘). 제목 줄은 회원별 정보 패널과 같고 뒤로가기가 패널을 닫는다
 * 목록: GET /api/owner/dashboard/lesson-journals (03 화면별 API 97) 무한 목록. 대시보드 카드와 같은 행이고 최근 작성부터 10개씩 받는다. 패널을 열 때 받는다
 *   받기 전에는 행 자리에 스켈레톤을 두고, 일지가 없으면 안내 한 줄을 둔다. 목록 아래 끝까지 내리면 다음 페이지를 받는다
 * 행을 누르면 그 수업의 수업일지 패널을 이 패널 위에 띄운다
 */

// 받기 전 행 자리 수
const skeletonRowCount = 6;

// isOpen: 열림, onClose: 닫기 (뒤로가기, 딤), onSelectJournal(journal): 행을 누를 때
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function LessonJournalListPanel({isOpen, onClose, onSelectJournal}) {
    const titleId = useId();
    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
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
