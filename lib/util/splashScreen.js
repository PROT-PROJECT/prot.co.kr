/*
 * 앱을 켤 때 뜨는 네이티브 스플래시 (Capacitor Splash Screen 플러그인 @capacitor/splash-screen)
 * 앱을 켠 순간부터 서버의 웹 화면을 받아 첫 화면을 그릴 때까지 네이티브 스플래시가 덮고, 웹이 다 그린 뒤 hideSplashScreen 으로 닫는다
 *   닫는 곳: 회원앱, 트레이너앱 레이아웃의 AppSplashScreen (첫 화면을 그렸을 때), 회원앱 첫 화면의 Splash (갈 화면을 정해 옮겼을 때),
 *   레이아웃 밖의 루트 오류 화면과 없는 주소 화면이 같이 쓰는 RootErrorNotice (그 화면을 그렸을 때)
 * 웹 브라우저와 플러그인이 없는 예전 앱 빌드에서는 아무것도 하지 않는다. 브라우저에서는 웹 스플래쉬(components/user/Splash.jsx)만 보인다
 * 앱에서 쓰려면 네이티브 앱 프로젝트에 같은 플러그인(npx cap sync), 스플래시 그림과 capacitor.config 설정을 넣어 다시 빌드해야 한다 (프로젝트 CLAUDE.md 외부 연동)
 *   capacitor.config 의 plugins.SplashScreen 은 launchAutoHide: true, launchShowDuration: 5000 으로 둔다
 *   플러그인 기본값(0.5초 뒤 저절로 닫힘)이면 웹이 그리기 전에 닫힌다. launchAutoHide: false 면 서버가 응답하지 않거나 닫는 곳이 없는 화면에서 스플래시가 닫히지 않는다
 */

import {loadNativePlugin} from "@/lib/util/nativePlugin";

// 네이티브 스플래시를 닫는다 (브라우저에서만 부른다). 이미 닫혔으면 아무 일도 없다
export const hideSplashScreen = async () => {
    const loadedPlugin = await loadNativePlugin('SplashScreen', () => import("@capacitor/splash-screen"));
    if (loadedPlugin === null) return;

    await loadedPlugin.plugin.hide();
};
