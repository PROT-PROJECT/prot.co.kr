'use client';

import {useId} from "react";
import useThemeMode from "@/hooks/useThemeMode";
import {THEME_MODE_OPTIONS} from "@/lib/util/constants";
import {controlClassName, defaultControlClassName, selectedControlClassName, settingsCardClassName, settingsCardTitleClassName} from "@/components/owner/ownerClassNames";

// 설정 헬스장 정보의 화면 모드 카드 (사용자 지시 12-01). Figma 에 없는 카드라 같은 화면의 설정 카드 모양(settingsCardClassName)으로 그린다
// 기본은 기기 설정이고, 버튼을 누르면 저장하기 없이 바로 그 모드로 바뀐다. 고른 모드는 이 브라우저에 남고 회원앱, 트레이너앱과 따로다 (lib/util/themeMode.js)
// 버튼은 위 설정 탭 줄과 같은 PROT / Controls 모양과 폭이다. 서버에서 그린 첫 화면은 기기 설정이 골라진 채로 그리고 브라우저에서 고른 모드로 다시 그린다 (useThemeMode)
// 제목 아래 설명 문구는 두지 않는다 (사용자 지시 12-11)

// className: 바깥 여백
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
