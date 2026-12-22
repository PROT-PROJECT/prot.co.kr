import {Suspense} from "react";
import UserBoard from "@/components/owner/UserBoard";
import UserMetricCards from "@/components/owner/UserMetricCards";

export const metadata = {
    title: '회원 관리',
};

// 대표 웹 회원 관리. Figma 회원 관리01(1:2556), 다크(31:35232) 1440x960 기준
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 좌표는 머리줄(64px) 아래 본문 기준이다
// Figma 본문 스크롤 영역 아래(본문 y 1096.5)에 놓인 카드 두 개(오늘의 트레이너별 일정, 방금 작성된 수업 일지)는 대시보드 카드라 회원 관리와 맞지 않고,
// 회원 표 아래 214px 떨어져 있어 넣지 않았다
// 숫자 카드와 회원 표는 API 로 받는다 (UserMetricCards, UserBoard. 11 화면별 API 106)

export default function Page() {
    return (
        // Figma 회원 표 카드는 화면 아래 13.59px 위에서 끝난다
        <div className="px-[28px] pt-[30.17px] pb-[13.585px]">
            <UserMetricCards/>

            {/* 상태 탭, 검색어, 페이지 주소(?status=, ?word=, ?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <UserBoard className="mt-[15.915px]"/>
            </Suspense>
        </div>
    );
}
