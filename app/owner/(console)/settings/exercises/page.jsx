import {Suspense} from "react";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsEquipmentBoard from "@/components/owner/SettingsEquipmentBoard";

export const metadata = {
    title: '센터 관리',
};

// 대표 웹 설정의 보유 기구 탭 (Figma 2017:38612, 고객 요청 12-11, 정해야할것 09-A)
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 여백은 헬스장 상품 화면과 같다
// 보유 기구 수량은 SettingsEquipmentBoard, 전체 운동 표에서 넣고 빼는 것은 SettingsExerciseBoard 에 적었다

export default function Page() {
    return (
        <div className="px-[28.02px] pt-[22.019px] pb-[78.435px]">
            <SettingsHeader selectedTab={settingsTabs.exercises}/>
            {/* 보유 탭, 부위, 검색어, 페이지 주소(?ownership=, ?part=, ?word=, ?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <SettingsEquipmentBoard className="mt-[20.002px]"/>
            </Suspense>
        </div>
    );
}
