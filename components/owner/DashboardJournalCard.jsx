'use client';

import {useRouter} from "next/navigation";
import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import LessonJournalPanel from "@/components/owner/LessonJournalPanel";
import LessonJournalListPanel from "@/components/owner/LessonJournalListPanel";
import {JournalRow, JournalRowSkeleton, journalRowListClassName} from "@/components/owner/LessonJournalRow";
import {bodySmallClassName, cardClassName} from "@/components/owner/ownerClassNames";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";

// 대시보드(1:88) 방금 작성된 수업 일지 카드. Figma PROT / Card (Kind=Exercise 117) 인스턴스(31:72324, 다크 31:70396), 행은 Kind=Exercise 111
// Figma 수정본은 위 줄(문의, 상담 탭 카드와 트레이너 일일 PT 시간표) 아래 오른쪽 칸에 둔다 (y 836, 위 줄 아래 24px)
// 행: GET /api/owner/dashboard/lesson-journals?per_page=4 (03 화면별 API 97). 지금 센터 수업의 작성완료한 일지가 최근 작성부터 온다. 행 모양은 LessonJournalRow
// 받기 전에는 행 자리에 스켈레톤을 두고, 일지가 없으면 행 자리에 안내 한 줄을 둔다. 받지 못하면 그 자리를 비운다
// 이동 (Figma 에 연결과 갈 화면이 없어 정한 기본안이다, 사용자 지시 12-10, 정해야할것 대표-15)
//   행 → 그 수업의 수업일지 패널(LessonJournalPanel)을 대시보드 위에 띄운다
//   전체 → → 수업 일지 전체 패널(LessonJournalListPanel)을 띄우고, 그 패널의 행은 수업일지 패널을 그 위에 띄운다

// 방금 작성된 수업 일지 카드 틀. Figma PROT / Card 18px 모서리, 테두리, 그림자 (대표 웹 카드 cardClassName)
const dashboardCardClassName = `flex min-w-0 flex-col px-[19.67px] pt-[16.67px] pb-[19.66px] ${cardClassName}`;

// 카드 행 수 (03 화면별 API 97 per_page 4). 받기 전 스켈레톤 행 수도 같다
const journalRowCount = 4;

export default function DashboardJournalCard() {
    const router = useRouter();
    // 수업 일지 전체 패널, 수업일지 패널. 고른 수업은 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [isListOpen, setIsListOpen] = useState(false);
    const [selectedLessonId, setSelectedLessonId] = useState(null);
    const [isJournalOpen, setIsJournalOpen] = useState(false);

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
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

            {/* 패널은 카드 밖에 둔다. 카드의 drop-shadow(filter)가 fixed 패널의 기준 상자가 되어 화면 전체를 덮지 못한다 */}
            <LessonJournalListPanel isOpen={isListOpen} onClose={() => {
                setIsListOpen(false);
                setIsJournalOpen(false);
            }} onSelectJournal={openJournal}/>
            {/* 전체 패널 위에 띄우면 전체 패널이 딤을 깔아서 투명으로 둔다 */}
            <LessonJournalPanel
                isOpen={isJournalOpen}
                onClose={() => setIsJournalOpen(false)}
                lessonId={selectedLessonId}
                onMember={lesson => router.push(`/owner/users?word=${encodeURIComponent(lesson.center_user.name)}`)}
            />
        </>
    );
}

// 방금 작성된 수업 일지 카드 제목 줄. 제목, 안내 글('트레이너가 앱에서 작성한 일지'), 전체 → 다 (예전에는 오늘의 트레이너별 일정 카드도 같이 썼다)
// onShowAll: 전체 → 를 누를 때 (수업 일지 전체 패널 열기)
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
