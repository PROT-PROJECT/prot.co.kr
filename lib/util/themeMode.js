import {THEME_MODE_DARK, THEME_MODE_LIGHT, THEME_MODE_SYSTEM} from "@/lib/util/constants";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

// 화면 모드 (회원앱, 트레이너앱 마이와 대표 웹 설정의 화면 모드). 기본은 기기 설정을 따르고, 라이트나 다크를 고르면 이 기기(localStorage)에 남긴다
// 고른 모드는 html 의 data-theme 에 넣고, tailwind.css 의 dark: 변형이 기기 설정보다 이 값을 먼저 본다. 기기 설정을 고르면 data-theme 을 뺀다
// 앱에서는 상태바, 하단 내비게이션 바 아이콘 색도 고른 모드에 맞춘다 (applySystemBarsStyle). 앱을 켤 때 뜨는 네이티브 스플래시는 웹보다 먼저 떠서 기기 설정을 따른다
// 대표 웹(/owner)은 앱과 저장 키를 따로 써서, 같은 브라우저에서 앱 화면과 대표 웹을 열어도 한쪽에서 고른 모드가 다른 쪽을 바꾸지 않는다
// 관리자(/admin)는 화면 모드 메뉴가 없어 늘 기기 설정을 따른다. 같은 브라우저에 고른 값이 남아 있어도 넣지 않는다
// 저장소를 막은 브라우저(사생활 보호 모드 등)에서는 남기지 못해 그 화면에서만 바뀌고, 다시 열면 기기 설정을 따른다 (최근 검색어와 같다, 06 프론트 연동 5)

// 회원앱, 트레이너앱 저장 키와 대표 웹 저장 키
const APP_THEME_MODE_STORAGE_KEY = 'theme_mode';
const OWNER_THEME_MODE_STORAGE_KEY = 'owner_theme_mode';

const OWNER_PATH_PATTERN = /^\/owner(\/|$)/;
const ADMIN_PATH_PATTERN = /^\/admin(\/|$)/;

// 지금 주소의 저장 키 (대표 웹이면 대표 웹 키)
const getThemeModeStorageKey = () => OWNER_PATH_PATTERN.test(window.location.pathname) ? OWNER_THEME_MODE_STORAGE_KEY : APP_THEME_MODE_STORAGE_KEY;

// 첫 화면을 그리기 전에 저장된 모드를 html 에 넣는 스크립트 (RootLayout 의 head). 그린 뒤에 넣으면 기기 설정 색이 잠깐 보였다 바뀐다
// 저장 키는 getThemeModeStorageKey 와 같은 방법으로 고른다
export const themeModeScript = `(function () {
    try {
        if (/${ADMIN_PATH_PATTERN.source}/.test(location.pathname)) return;
        var storageKey = /${OWNER_PATH_PATTERN.source}/.test(location.pathname) ? '${OWNER_THEME_MODE_STORAGE_KEY}' : '${APP_THEME_MODE_STORAGE_KEY}';
        var themeMode = localStorage.getItem(storageKey);
        if (themeMode === '${THEME_MODE_LIGHT}' || themeMode === '${THEME_MODE_DARK}') document.documentElement.setAttribute('data-theme', themeMode);
    } catch (error) {}
})();`;

// 지금 화면 모드. 스크립트나 saveThemeMode 가 넣은 html 의 data-theme 을 읽는다
export const readThemeMode = () => document.documentElement.getAttribute('data-theme') ?? THEME_MODE_SYSTEM;

// 앱의 상태바, 하단 내비게이션 바 아이콘 색을 화면 모드에 맞춘다. 화면이 상태바 밑까지 그려져서, 맞추지 않으면 기기와 다른 모드를 골랐을 때 아이콘이 바탕색에 묻힌다
// Capacitor 8 에 들어 있는 SystemBars 로 바꾼다. 기기 설정은 기기 모드를 따르는 DEFAULT 다
// 웹 브라우저와 SystemBars 가 없는 예전 앱 빌드에서는 아무것도 하지 않는다 (loadNativePlugin)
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

// 고른 모드를 바로 화면에 넣고 기기에 남긴다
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
        // 남기지 못해도 이 화면에서는 고른 모드로 보인다
    }
};
