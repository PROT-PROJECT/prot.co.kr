'use client';

import {useId} from "react";
import useThemeMode from "@/hooks/useThemeMode";
import {THEME_MODE_OPTIONS} from "@/lib/util/constants";
import {controlClassName, defaultControlClassName, selectedControlClassName, settingsCardClassName, settingsCardTitleClassName} from "@/components/owner/ownerClassNames";

export default function SettingsThemeModeCard({className = ''}) {
    const {themeMode, changeThemeMode} = useThemeMode();
    const titleId = useId();

    return (
        <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <h2 id={titleId} className={settingsCardTitleClassName}>화면 모드</h2>
            <div role="radiogroup" aria-labelledby={titleId} className="mt-[16px] flex flex-wrap gap-[8.017px]">
                {THEME_MODE_OPTIONS.map(option => {
                    const isSelected = option.value === themeMode;

                    return (
                        <button key={option.value} type="button" role="radio" aria-checked={isSelected} onClick={() => changeThemeMode(option.value)} className={`cursor-pointer ${controlClassName} ${isSelected ? selectedControlClassName : defaultControlClassName}`}>
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
