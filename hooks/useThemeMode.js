'use client';

import {useSyncExternalStore} from "react";
import {THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {readThemeMode, saveThemeMode} from "@/lib/util/themeMode";

// 앱 마이의 화면 모드 메뉴(ThemeModeMenuButton)와 대표 웹 설정의 화면 모드 카드(SettingsThemeModeCard)가 지금 모드를 읽고 바꾸는 훅. 바꾸면 같은 모드를 읽는 곳(메뉴 행의 보조 문구, 시트의 고른 행)이 같이 다시 그려진다

const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

// 서버에는 고른 모드가 없어 기기 설정으로 그리고, 브라우저에서 처음 그린 뒤 html 의 값으로 다시 그린다
const getServerThemeMode = () => THEME_MODE_SYSTEM;

export default function useThemeMode() {
    const themeMode = useSyncExternalStore(subscribe, readThemeMode, getServerThemeMode);

    const changeThemeMode = (nextThemeMode) => {
        saveThemeMode(nextThemeMode);
        listeners.forEach(listener => listener());
    };

    return {themeMode, changeThemeMode};
}
