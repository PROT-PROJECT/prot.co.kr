import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsMembershipCard from "@/components/owner/SettingsMembershipCard";
import SettingsPtProductCard from "@/components/owner/SettingsPtProductCard";

export const metadata = {
    title: '설정',
};

export default function Page() {
    return (
        <div className="px-[28.02px] pt-[22.019px] pb-[78.435px]">
            <SettingsHeader selectedTab={settingsTabs.products}/>
            <SettingsMembershipCard className="mt-[20.002px]"/>
            <SettingsPtProductCard className="mt-[18.009px]"/>
        </div>
    );
}
