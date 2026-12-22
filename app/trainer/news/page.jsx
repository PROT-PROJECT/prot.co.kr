import {Suspense} from "react";
import {NewsSearchButton} from "@/components/app/NewsSearch";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerNewsBoard from "@/components/trainer/TrainerNewsBoard";
import TrainerNewsCenterName from "@/components/trainer/TrainerNewsCenterName";
import TrainerNewsSearch from "@/components/trainer/TrainerNewsSearch";

// 트레이너앱 헬스장 소식. Figma 헬스장 소식_트레이너(1:9207), 다크(31:30821) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 탭 줄, 배너, 공지사항, 이벤트 목록은 회원앱 소식과 같은 Figma 모습이라 같은 NewsNoticeBoard 를 트레이너 소식 API 로 그린다 (TrainerNewsBoard. 탭 줄 자리, 배너 넘김 막대만 variant 로 다르다)
// 트레이너앱에는 공지사항, 이벤트 탭 시안이 없어서 그 탭의 목록은 회원앱 소식 공지사항(1:4984), 이벤트(1:5090) 시안의 자리를 쓴다
// 머리줄의 센터명은 지금 센터이고 회원앱과 다르게 아이콘 없는 글자이며 Figma 연결이 없다 (TrainerNewsCenterName)
// 검색 아이콘(1:9241)은 회원앱 소식과 같은 그림이고, 회원앱처럼 제목 검색 시트를 띄운다 (TrainerNewsSearch, 사용자 지시 11-26)

export default function Page() {
    return (
        // Figma 본문 영역이 탭바 쪽 아래 128px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 행이 같은 자리에 오게 비운다
        <div className="pb-[128px]">
            {/* Figma 제목 상자 폭 280px 과 검색 아이콘 사이 44px 를 간격으로 둔다. 탭 줄은 센터명 아래 6px (y 70) 에 온다 */}
            <header className="flex items-start gap-[44px] pt-[9px] pr-[26px] pb-[6px] pl-[20px]">
                <div className="min-w-0 flex-1">
                    <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
                    <TrainerNewsCenterName/>
                </div>
                {/* 검색어 주소(?search_word=)를 읽는 부분만 따로 기다린다. 기다리는 동안 같은 자리에 아이콘을 그린다 */}
                <Suspense fallback={<NewsSearchButton className="mt-[13.11px]"/>}>
                    <TrainerNewsSearch className="mt-[13.11px]"/>
                </Suspense>
            </header>

            {/* 탭 주소(?type=)를 읽는 부분만 따로 기다린다. 정적 렌더에서 화면 전체가 클라이언트 렌더로 넘어가지 않게 한다 */}
            <Suspense fallback={null}>
                <TrainerNewsBoard/>
            </Suspense>

            <TrainerTabBar selectedTabKey="news"/>
        </div>
    );
}
