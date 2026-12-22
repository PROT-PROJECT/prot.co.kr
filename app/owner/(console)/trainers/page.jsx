import {Suspense} from "react";
import TrainerBoard from "@/components/owner/TrainerBoard";
import TrainerMetricCards from "@/components/owner/TrainerMetricCards";

export const metadata = {
    title: '트레이너 관리',
};

// 대표 웹 트레이너 관리. Figma 트레이너 관리01(1:2972), 다크(31:35846) 1440x960 기준
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다 (Figma 는 Navigation 인스턴스 두 개를 겹쳐 그렸다). 좌표는 머리줄(64px) 아래 본문 기준이다
// 위쪽 숫자 카드는 회원 관리와 같은 PROT / Card (Kind=Metric) 라서 대표 웹 숫자 카드(OwnerMetricCard)로 그린다
// Figma 본문 스크롤 영역 아래(본문 y 1096.5)에 놓인 카드 두 개(오늘의 트레이너별 일정 등)는 대시보드 카드라 이 화면과 모양이 다르고,
// 트레이너 표 아래 214px 떨어져 있어 넣지 않았다
// 숫자 카드와 트레이너 표는 API 로 받는다 (TrainerMetricCards, TrainerBoard. 11 화면별 API 110)

export default function Page() {
    return (
        // Figma 트레이너 표 카드는 화면 아래 13.59px 위에서 끝난다
        <div className="px-[28px] pt-[30.17px] pb-[13.585px]">
            <TrainerMetricCards/>

            {/* 상태 탭, 검색어, 페이지 주소(?status=, ?word=, ?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <TrainerBoard className="mt-[15.915px]"/>
            </Suspense>
        </div>
    );
}
