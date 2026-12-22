import {Suspense} from "react";
import UserTabBar from "@/components/user/UserTabBar";
import CurrentCenterDetail from "@/components/user/CurrentCenterDetail";
import NewsNoticeBoard from "@/components/app/NewsNoticeBoard";
import NewsSearch, {NewsSearchButton} from "@/components/app/NewsSearch";

// 회원앱 소식. Figma 소식 전체(1:4875), 공지사항(1:4984), 이벤트(1:5090), 다크(31:25139, 31:25248, 31:25354) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 센터명은 지금 센터(저장된 내 정보(useAuth 의 user))이고, 센터 자세히보기 바텀시트(1:4387)를 띄운다 (CurrentCenterDetail)
// 탭, 배너, 공지사항, 이벤트 목록은 트레이너앱과 같이 쓰는 NewsNoticeBoard 가 공지 API 로 그린다
// 검색 아이콘은 Figma 에 연결된 화면이 없어서 트레이너 이름 검색과 같은 모양의 제목 검색 시트를 띄운다 (NewsSearch, 사용자 지시 11-26)
export default function Page() {
    return (
        // Figma 본문 영역이 탭바 쪽 아래 128px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 행이 같은 자리에 오게 비운다
        <div className="pb-[128px]">
            {/* Figma 제목 상자 폭 280px 과 검색 아이콘 사이 42px 를 간격으로 둔다 */}
            <header className="flex items-start gap-[42px] pt-[12px] pr-[28px] pl-[20px]">
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
                    <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
                    <CurrentCenterDetail/>
                </div>
                {/* 검색어 주소(?search_word=)를 읽는 부분만 따로 기다린다. 기다리는 동안 같은 자리에 아이콘을 그린다 */}
                <Suspense fallback={<NewsSearchButton className="mt-[10px]"/>}>
                    <NewsSearch variant="user" className="mt-[10px]"/>
                </Suspense>
            </header>

            {/* 탭 주소(?type=)를 읽는 부분만 따로 기다린다. 정적 렌더에서 화면 전체가 클라이언트 렌더로 넘어가지 않게 한다 */}
            <Suspense fallback={null}>
                <NewsNoticeBoard variant="user"/>
            </Suspense>

            <UserTabBar selectedTabKey="news"/>
        </div>
    );
}
