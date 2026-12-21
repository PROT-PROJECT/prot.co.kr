import {THEME_MODE_DARK, THEME_MODE_LIGHT, THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

const APP_THEME_MODE_STORAGE_KEY = 'theme_mode';
const OWNER_THEME_MODE_STORAGE_KEY = 'owner_theme_mode';

const OWNER_PATH_PATTERN = /^\/owner(\/|$)/;
const ADMIN_PATH_PATTERN = /^\/admin(\/|$)/;

const getThemeModeStorageKey = () => OWNER_PATH_PATTERN.test(window.location.pathname) ? OWNER_THEME_MODE_STORAGE_KEY : APP_THEME_MODE_STORAGE_KEY;

export const themeModeScript = `(function () {
    try {
        if (/${ADMIN_PATH_PATTERN.source}/.test(location.pathname)) return;
        var storageKey = /${OWNER_PATH_PATTERN.source}/.test(location.pathname) ? '${OWNER_THEME_MODE_STORAGE_KEY}' : '${APP_THEME_MODE_STORAGE_KEY}';
        var themeMode = localStorage.getItem(storageKey);
        if (themeMode === '${THEME_MODE_LIGHT}' || themeMode === '${THEME_MODE_DARK}') document.documentElement.setAttribute('data-theme', themeMode);
    } catch (error) {}
})();`;

export const readThemeMode = () => document.documentElement.getAttribute('data-theme') ?? THEME_MODE_SYSTEM;

export const applySystemBarsStyle = async (themeMode) => {
    const systemBars = await loadNativePlugin('SystemBars', () => import("@capacitor/core"));
    if (systemBars === null) return;

    const {SystemBarsStyle} = await import("@capacitor/core");
    const systemBarsStyles = {
        [THEME_MODE_SYSTEM]: SystemBarsStyle.Default,
        [THEME_MODE_LIGHT]: SystemBarsStyle.Light,
        [THEME_MODE_DARK]: SystemBarsStyle.Dark,
    };

    await systemBars.plugin.setStyle({style: systemBarsStyles[themeMode]});
};

export const saveThemeMode = (themeMode) => {
    if (themeMode === THEME_MODE_SYSTEM) {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', themeMode);
    }

    applySystemBarsStyle(themeMode);

    try {
        if (themeMode === THEME_MODE_SYSTEM) {
            localStorage.removeItem(getThemeModeStorageKey());
        } else {
            localStorage.setItem(getThemeModeStorageKey(), themeMode);
        }
    } catch {
    }
};
