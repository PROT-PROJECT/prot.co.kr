import SettingsContractButton from "@/components/owner/SettingsContractButton";
import SettingsCenterPtProductCard from "@/components/owner/SettingsCenterPtProductCard";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsMembershipCard from "@/components/owner/SettingsMembershipCard";
import SettingsPtProductCard from "@/components/owner/SettingsPtProductCard";
import {controlClassName, defaultControlClassName} from "@/components/owner/ownerClassNames";

export const metadata = {
    title: '센터 관리',
};

// 대표 웹 설정 · 헬스장 상품. Figma 설정02_헬스장 상품(1:14822), 다크(31:37841) 1440x960 기준
// 왼쪽 메뉴와 머리줄은 (console) 레이아웃이 그린다. 좌표는 머리줄(64px) 아래 본문 기준이다
// 회원권 추가(1:14977), 회원권 수정(1:14998) 모달도 이 화면에서 띄운다
// 정기 회원권 카드와 등록된 PT 상품 카드는 API 로 받는다 (SettingsMembershipCard 04 화면별 API 126, 127, SettingsPtProductCard 10 화면별 API 128)
// 센터 공통 PT 상품 카드가 그 사이에 있고, 트레이너별 PT 상품 카드는 시안에 없지만 남긴다

export default function Page() {
    return (
        // Figma 본문 영역은 PT 상품 카드 아래 78.43px 까지다
        <div className="px-[28.02px] pt-[22.019px] pb-[78.435px]">
            <div className="relative">
                <SettingsHeader selectedTab={settingsTabs.products}/>
                {/* 시안(설정02)의 오른쪽 버튼. 휴회 조건 버튼은 서버에 없어 비활성 (휴회 조건은 회원권 수정 창에서 상품별로 설정) */}
                <div className="absolute right-0 bottom-0 flex gap-[8.017px]">
                    <SettingsContractButton className={`${controlClassName} ${defaultControlClassName}`}/>
                    <button type="button" disabled className={`${controlClassName} ${defaultControlClassName} cursor-default opacity-40`}>휴회 조건 설정</button>
                </div>
            </div>
            <SettingsMembershipCard className="mt-[20.002px]"/>
            <SettingsCenterPtProductCard className="mt-[18.009px]"/>
            <SettingsPtProductCard className="mt-[18.009px]"/>
        </div>
    );
}
