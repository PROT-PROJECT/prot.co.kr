import {loadNativePlugin} from "@/lib/util/nativePlugin";

/*
 * 아이폰 앱에서 화면 왼쪽 끝을 밀어 이전 화면으로 가는 동작을 켜고 끈다 (브라우저에서만 부른다)
 * iOS 앱이 앱 코드에 직접 넣은 BackGesture 플러그인을 부른다 (native/user, native/trainer 의 ios/App/App/SceneDelegate.swift)
 * 밀어서 뒤로가기는 웹뷰 기록만 오가서, 시트나 모달이 열린 채 밀면 그 창을 닫지 않고 이전 화면으로 넘어간다
 *   그래서 열린 시트, 모달, 메뉴가 있는 동안은 끄고, 다 닫히면 다시 켠다 (lib/util/overlayStack)
 * 안드로이드, 웹 브라우저, 이 플러그인을 넣기 전의 iOS 앱 빌드에서는 플러그인이 없어 아무것도 하지 않는다 (loadNativePlugin)
 */

// 플러그인은 앱에서 처음 부를 때 한 번만 등록한다. Capacitor 는 같은 이름을 두 번 등록하면 경고만 남기고 처음 것을 돌려준다
let backGesturePluginPromise = null;

const loadBackGesturePlugin = () => {
    backGesturePluginPromise ??= loadNativePlugin('BackGesture', async () => {
        const {registerPlugin} = await import("@capacitor/core");
        return {BackGesture: registerPlugin('BackGesture')};
    });
    return backGesturePluginPromise;
};

// isEnabled: 밀어서 뒤로가기를 켤지
export const setBackGestureEnabled = async (isEnabled) => {
    const backGesture = await loadBackGesturePlugin();
    if (backGesture === null) return;

    await backGesture.plugin.setEnabled({enabled: isEnabled});
};
