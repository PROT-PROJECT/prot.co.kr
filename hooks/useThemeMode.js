'use client';

import {useSyncExternalStore} from "react";
import {THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {readThemeMode, saveThemeMode} from "@/lib/util/themeMode";

const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const getServerThemeMode = () => THEME_MODE_SYSTEM;

export default function useThemeMode() {
    const themeMode = useSyncExternalStore(subscribe, readThemeMode, getServerThemeMode);

    const changeThemeMode = (nextThemeMode) => {
        saveThemeMode(nextThemeMode);
        listeners.forEach(listener => listener());
    };

    return {themeMode, changeThemeMode};
}
