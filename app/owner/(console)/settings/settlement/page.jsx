import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsSettlementForm from "@/components/owner/SettingsSettlementForm";

export const metadata = {
    title: '트레이너 정산',
};

export default function Page() {
    return (
        <div className="pt-[22.019px] pr-[22.66px] pb-[25.01px] pl-[28px]">
            <SettingsHeader selectedTab={settingsTabs.settlement}/>
            <SettingsSettlementForm className="mt-[20.002px]"/>
        </div>
    );
}
