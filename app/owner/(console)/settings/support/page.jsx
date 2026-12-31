import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import OwnerSupport from "@/components/owner/OwnerSupport";

export const metadata = {
    title: '대표 고객센터',
};

export default function Page() {
    return (
        <div className="pt-[22.019px] pr-[22.66px] pb-[25.01px] pl-[28px]">
            <SettingsHeader selectedTab={settingsTabs.account}/>
            <OwnerSupport/>
        </div>
    );
}
