import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import OwnerAccount from "@/components/owner/OwnerAccount";

export const metadata = {
    title: '계정 관리',
};

export default function Page() {
    return (
        <div className="pt-[22.019px] pr-[22.66px] pb-[25.01px] pl-[28px]">
            <SettingsHeader selectedTab={settingsTabs.account}/>
            <OwnerAccount/>
        </div>
    );
}
