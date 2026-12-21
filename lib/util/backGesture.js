import {loadNativePlugin} from "@/lib/util/nativePlugin";

let backGesturePluginPromise = null;

const loadBackGesturePlugin = () => {
    backGesturePluginPromise ??= loadNativePlugin('BackGesture', async () => {
        const {registerPlugin} = await import("@capacitor/core");
        return {BackGesture: registerPlugin('BackGesture')};
    });
    return backGesturePluginPromise;
};

export const setBackGestureEnabled = async (isEnabled) => {
    const backGesture = await loadBackGesturePlugin();
    if (backGesture === null) return;

    await backGesture.plugin.setEnabled({enabled: isEnabled});
};
