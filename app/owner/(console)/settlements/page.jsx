import {Suspense} from "react";
import SettlementBoard from "@/components/owner/SettlementBoard";

export const metadata = {
    title: '월 정산',
};

// 대표 웹 월 정산. 시안이 없어 기존 대표 웹 부품으로 만든 예비 화면이다
export default function Page() {
    return (
        <div className="px-[28px] pt-[22.019px] pb-[40px]">
            {/* 주소의 ?month= 를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <SettlementBoard/>
            </Suspense>
        </div>
    );
}
