import {Suspense} from "react";
import {cookies} from "next/headers";
import DashboardKpiSection from "@/components/owner/DashboardKpiSection";
import DashboardRequestTabsCard from "@/components/owner/DashboardRequestTabsCard";
import DashboardTimetableCard from "@/components/owner/DashboardTimetableCard";
import DashboardConfirmationCard from "@/components/owner/DashboardConfirmationCard";
import DashboardLessonRequestCard from "@/components/owner/DashboardLessonRequestCard";
import DashboardJournalCard from "@/components/owner/DashboardJournalCard";
import DashboardStartGuideCard from "@/components/owner/DashboardStartGuideCard";
import HydratedOnly from "@/components/app/HydratedOnly";
import InquiryPanel from "@/components/owner/InquiryPanel";
import {startGuideShownCookieName} from "@/components/owner/ownerStartGuide";

export const metadata = {
    title: '대시보드',
};

// 대표 웹 대시보드. Figma 대시보드(1:88, 다크 31:32387)
// Figma 수정본(12-04): 위 줄은 문의, 상담 탭 카드(1:225)와 트레이너 일일 PT 시간표(860:7697), 아래 줄 오른쪽 칸은 방금 작성된 수업 일지(31:72324)다
//   오늘의 트레이너별 일정 카드(31:72249)는 수정본에서 숨겨 그리지 않는다. 아래 줄 왼쪽 칸은 Figma 처럼 비운다
// 같은 섹션의 대시보드(1:427)는 문의, 상담 행 버튼 글자만 확인 대신 응답인 프레임이다. 들어오는 연결이 없고 화면 안 조작으로 바뀌는 곳도 없어 만들지 않았다
// 모든 문의 보기, 문의 행의 확인은 이 화면 위에 문의 패널(1:1895, 1:2210)을 띄운다 (InquiryPanel)
// 카드마다 자기 API 를 부르고 받기 전에는 카드 안에 스켈레톤을 둔다 (03 화면별 API 97). 대표 웹 쿼리는 늘 새로 받는다 (app/owner/layout.jsx staleTime 0)
// 시작 가이드 카드는 지난번에 이 브라우저에서 보였는지를 쿠키로 읽어 넘긴다. 보였으면 받기 전부터 스켈레톤을 그려 아래 카드가 밀리지 않게 한다 (DashboardStartGuideCard)

export default async function OwnerDashboardPage() {
    const cookieStore = await cookies();
    const wasStartGuideShown = cookieStore.has(startGuideShownCookieName);

    return (
        <>
            {/* Figma 본문은 안쪽 스크롤 영역이다. 문서 스크롤로 두고, 마지막 카드 아래 여백은 Figma 에 없어 양옆 여백(28px)과 같게 둔다 */}
            <div className="pt-[30.84px] pb-[28px]">
                {/* 시작 가이드는 Figma 에 없다. 운영 전 설정을 마치지 않은 대표에게만 맨 위에 그린다 (DashboardStartGuideCard) */}
                <DashboardStartGuideCard wasShown={wasStartGuideShown}/>
                <DashboardKpiSection/>

                <div className="mt-[17.66px] px-[28px]">
                    <div className="grid grid-cols-2 gap-[14px]">
                        <DashboardRequestTabsCard/>
                        <DashboardTimetableCard/>
                    </div>

                    {/* Figma 수정본 위 줄 아래 24px */}
                    <div className="mt-[24px] grid grid-cols-2 gap-[14px]">
                        <div className="flex min-w-0 flex-col gap-[14px]">
                            <DashboardLessonRequestCard/>
                            <DashboardConfirmationCard/>
                        </div>
                        <div className="col-start-2 min-w-0">
                            <DashboardJournalCard/>
                        </div>
                    </div>
                </div>
            </div>

            {/* 주소 쿼리를 읽는 컴포넌트라 Suspense 로 감싼다
                하이드레이션 뒤에만 그린다. 이 화면은 시작 가이드 쿠키를 읽어 요청마다 서버에서 그려서 서버가 패널도 그리는데, 대시보드 문의 카드가 같은 문의 수 쿼리를
                먼저 받기 시작하면 닫힌 패널의 미응답 수 스켈레톤이 서버 HTML 과 달라져 하이드레이션 오류가 난다 */}
            <Suspense fallback={null}>
                <HydratedOnly>
                    <InquiryPanel/>
                </HydratedOnly>
            </Suspense>
        </>
    );
}
