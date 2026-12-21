import {loadNativePlugin} from "@/lib/util/nativePlugin";

export const hideSplashScreen = async () => {
    const loadedPlugin = await loadNativePlugin('SplashScreen', () => import("@capacitor/splash-screen"));
    if (loadedPlugin === null) return;

    await loadedPlugin.plugin.hide();
};
