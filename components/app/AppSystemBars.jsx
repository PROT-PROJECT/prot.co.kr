'use client';

import {useEffect} from "react";
import {THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {applySystemBarsStyle, readThemeMode} from "@/lib/util/themeMode";

// 회원앱, 트레이너앱 레이아웃에 둔다. 마이의 화면 모드로 라이트나 다크를 골라 두었으면 앱을 켤 때 상태바, 하단 내비게이션 바 아이콘 색을 그 모드에 맞춘다
// 기기 설정이면 SystemBars 가 처음부터 기기 모드를 따라서 부르지 않는다. 모드를 바꿀 때는 saveThemeMode 가 맞춘다
// 웹 브라우저와 SystemBars 가 없는 예전 앱 빌드에서는 아무것도 하지 않는다 (applySystemBarsStyle)
export default function AppSystemBars() {
    useEffect(() => {
        const themeMode = readThemeMode();
        if (themeMode !== THEME_MODE_SYSTEM) applySystemBarsStyle(themeMode);
    }, []);

    return null;
}
