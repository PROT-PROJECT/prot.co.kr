import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsCancelRuleForm from "@/components/owner/SettingsCancelRuleForm";

export const metadata = {
    title: 'PT 취소 규정',
};

export default function Page() {
    return (
        <div className="pt-[22.019px] pr-[22.66px] pb-[25.01px] pl-[28px]">
            <SettingsHeader selectedTab={settingsTabs.cancelRule}/>
            <SettingsCancelRuleForm className="mt-[20.002px]"/>
        </div>
    );
}
