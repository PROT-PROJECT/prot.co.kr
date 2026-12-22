import {Suspense} from "react";
import PaymentBoard from "@/components/owner/PaymentBoard";
import PaymentSummarySection from "@/components/owner/PaymentSummarySection";

export const metadata = {
    title: '결제 내역',
};

// 대표 웹 결제 내역. Figma 결제내역01(1:3427), 다크(31:37210) 1440x960 기준
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 좌표는 머리줄(64px) 아래 본문 기준이다
// 위쪽 기간 버튼과 숫자 카드, 아래 PT 등록 내역 표는 API 로 받는다 (PaymentSummarySection, PaymentBoard. 10 화면별 API 120, 121)

export default function Page() {
    return (
        // Figma 결제 표 카드는 화면 아래 83.91px 위에서 끝난다
        <div className="px-[28px] pt-[23.915px] pb-[83.91px]">
            <PaymentSummarySection/>

            {/* 기간, 페이지 주소(?period=, ?started_at=, ?ended_at=, ?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <PaymentBoard className="mt-[32.755px]"/>
            </Suspense>
        </div>
    );
}
