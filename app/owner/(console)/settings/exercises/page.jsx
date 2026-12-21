import {Suspense} from "react";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";
import SettingsExerciseBoard from "@/components/owner/SettingsExerciseBoard";

export const metadata = {
    title: '설정',
};

export default function Page() {
    return (
        <div className="px-[28.02px] pt-[22.019px] pb-[78.435px]">
            <SettingsHeader selectedTab={settingsTabs.exercises}/>
            <Suspense fallback={null}>
                <SettingsExerciseBoard className="mt-[20.002px]"/>
            </Suspense>
        </div>
    );
}
