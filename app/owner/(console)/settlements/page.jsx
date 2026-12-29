import {Suspense} from "react";
import SettlementBoard from "@/components/owner/SettlementBoard";

export const metadata = {
    title: '월 정산',
};

// 대표 웹 월 정산. Figma 27 / 수업료와 월 정산 (2186-41869)의 틀이고, 시안에 있어도 서버에 없는 값은 그리지 않았다 (SettlementBoard 주석)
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
