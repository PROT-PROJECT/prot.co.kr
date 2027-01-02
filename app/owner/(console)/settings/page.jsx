import CenterTransferCard from "@/components/owner/CenterTransferCard";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsAppInstallCard from "@/components/owner/SettingsAppInstallCard";
import SettingsBranchRuleCard from "@/components/owner/SettingsBranchRuleCard";
import SettingsCheckInBeaconCard from "@/components/owner/SettingsCheckInBeaconCard";
import SettingsCheckInQrCard from "@/components/owner/SettingsCheckInQrCard";
import SettingsGymInfoForm from "@/components/owner/SettingsGymInfoForm";
import SettingsPointCard from "@/components/owner/SettingsPointCard";
import SettingsPolicyCard from "@/components/owner/SettingsPolicyCard";
import SettingsThemeModeCard from "@/components/owner/SettingsThemeModeCard";
import SettingsTossPaymentsCard from "@/components/owner/SettingsTossPaymentsCard";

export const metadata = {
    title: '센터 관리',
};

export default function Page() {
    return (
        // Figma 아래 버튼 줄은 오른쪽 카드보다 10px 오른쪽(본문 오른쪽 끝에서 22.66px)까지 나와 있고, 그 아래 25.01px 가 빈다
        <div className="pt-[22.019px] pr-[22.66px] pb-[25.01px] pl-[28px]">
            <SettingsHeader selectedTab={settingsTabs.info}/>
            <SettingsGymInfoForm className="mt-[20.002px]"/>
            <SettingsCheckInBeaconCard className="mt-[20px]"/>
            <SettingsCheckInQrCard className="mt-[20px]"/>
            <SettingsAppInstallCard className="mt-[20px]"/>
            <SettingsTossPaymentsCard className="mt-[20px]"/>
            <SettingsPointCard className="mt-[20px]"/>
            <SettingsBranchRuleCard className="mt-[20px]"/>
            <CenterTransferCard className="mt-[20px]"/>
            <SettingsThemeModeCard className="mt-[20px]"/>
            <SettingsPolicyCard className="mt-[20px]"/>
        </div>
    );
}
