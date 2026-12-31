import SettingsTabs from "@/components/owner/SettingsTabs";
import {OWNER_BILLING_PATH} from "@/lib/util/constants";

// 설정 화면 위쪽 제목과 탭 줄. Figma 설정01_헬스장 정보(1:14584), 설정02_헬스장 상품(1:14822), 다크(31:37475, 31:37841)
// 네 화면이 같은 탭 줄을 쓰고, 선택된 탭은 경로로 정한다 (각 화면 page.jsx 가 selectedTab 을 준다)
// 제목(센터 관리)과 탭 이름, 순서는 Figma 센터 설정 및 계정의 센터 관리 시안이다.
// 요금 결제는 센터가 프로티에 내는 월 이용요금 화면이고(고객 답 12-14), 지금 센터에 따라 보이고 숨어서 탭 줄은 SettingsTabs 가 그린다
// Figma 는 헬스장 정보 화면의 헬스장 상품 탭(31:73779)에만 화면 이동을 걸었다. 같은 탭 줄이라 헬스장 상품 화면의 헬스장 정보 탭도 /owner/settings 로 잇는다
// Figma 수정본은 고른 탭 글자가 14px, 고르지 않은 탭 글자가 12px 이고 두 탭 모두 SemiBold 다 (네 시안 모두 같다, 12-10 대조)
// 탭을 바꿔도 탭 폭이 바뀌지 않게 Figma 폭(106.063px)에 글자를 가운데 둔다 (controlClassName)

export const settingsTabs = {
    info: 'info',
    products: 'products',
    cancelRule: 'cancelRule',
    exercises: 'exercises',
    settlement: 'settlement',
    billing: 'billing',
    account: 'account',
};

const tabs = [
    {key: settingsTabs.info, label: '헬스장 정보', href: '/owner/settings'},
    {key: settingsTabs.products, label: '헬스장 상품', href: '/owner/settings/products'},
    {key: settingsTabs.cancelRule, label: 'PT 취소 규정', href: '/owner/settings/cancel-rule'},
    {key: settingsTabs.settlement, label: '트레이너 정산', href: '/owner/settings/settlement'},
    {key: settingsTabs.exercises, label: '보유 기구', href: '/owner/settings/exercises'},
    {key: settingsTabs.billing, label: '요금 결제', href: OWNER_BILLING_PATH, isBilling: true},
    {key: settingsTabs.account, label: '계정 관리', href: '/owner/settings/account', isAlwaysShown: true},
];

// selectedTab: 지금 화면의 탭 (settingsTabs)
export default function SettingsHeader({selectedTab}) {
    return (
        <div>
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">센터 관리</h1>
            <SettingsTabs tabs={tabs} selectedTab={selectedTab}/>
        </div>
    );
}
