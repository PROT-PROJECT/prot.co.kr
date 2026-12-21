import SettingsTabs from "@/components/owner/SettingsTabs";
import {OWNER_BILLING_PATH} from "@/lib/util/constants";

export const settingsTabs = {
    info: 'info',
    products: 'products',
    exercises: 'exercises',
    billing: 'billing',
};

const tabs = [
    {key: settingsTabs.info, label: '헬스장 정보', href: '/owner/settings'},
    {key: settingsTabs.products, label: '헬스장 상품', href: '/owner/settings/products'},
    {key: settingsTabs.exercises, label: '보유 기구', href: '/owner/settings/exercises'},
    {key: settingsTabs.billing, label: '요금 결제', href: OWNER_BILLING_PATH, isBilling: true},
];

export default function SettingsHeader({selectedTab}) {
    return (
        <div>
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">설정</h1>
            <SettingsTabs tabs={tabs} selectedTab={selectedTab}/>
        </div>
    );
}
