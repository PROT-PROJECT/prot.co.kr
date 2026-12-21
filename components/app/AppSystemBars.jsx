'use client';

import {useEffect} from "react";
import {THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {applySystemBarsStyle, readThemeMode} from "@/lib/util/themeMode";

export default function AppSystemBars() {
    useEffect(() => {
        const themeMode = readThemeMode();
        if (themeMode !== THEME_MODE_SYSTEM) applySystemBarsStyle(themeMode);
    }, []);

    return null;
}
