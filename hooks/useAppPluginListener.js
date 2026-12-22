import {useEffect, useRef, useState} from "react";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

// App 플러그인(@capacitor/app)을 {plugin} 에 담아 준다. 앱이 아니거나 앱 빌드에 플러그인이 없으면 null (lib/util/nativePlugin)
export const loadAppPlugin = () => loadNativePlugin('App', () => import("@capacitor/app"));

/**
 * Capacitor 플러그인 이벤트를 듣는다. 회원앱, 트레이너앱의 앱 전용 동작이 쓴다
 *   기본은 App 플러그인 이벤트(backButton, appStateChange 등. AppBackButton, AppResumeRefetch)다
 *   다른 플러그인은 그 플러그인을 불러오는 함수를 loadPlugin 으로 넘긴다 (푸시 AppPushNotifications 는 lib/util/pushNotifications 의 loadPushPlugin)
 * 앱 안에서만 듣고 웹 브라우저(PC, 휴대폰 웹)에서는 아무것도 하지 않는다
 * 네이티브 플러그인이라 앱 빌드에 그 플러그인이 들어가야(npx cap sync 뒤 앱 빌드) 동작한다. 플러그인이 없는 예전 앱 빌드에서는 loadPlugin 이 null 을 돌려줘 듣지 않는다
 * loadPlugin 은 플러그인을 {plugin} 에 담아 돌려줘야 한다 (lib/util/nativePlugin 의 loadNativePlugin. 플러그인을 그대로 돌려주면 끝나지 않는다)
 * 리스너는 한 번만 걸고, 이벤트가 오면 마지막으로 넘긴 listener 를 부른다
 * 리스너를 다 걸었는지를 돌려준다. 리스너를 건 뒤에 불러야 하는 동작(푸시 토큰을 받는 register)은 이 값이 true 가 된 뒤 부른다
 * @param {string} eventName 플러그인 이벤트 이름
 * @param {(event: object, plugin: object) => void} listener 이벤트 값과 그 플러그인(App 의 exitApp 등을 부를 때)을 받는다
 * @param {{loadPlugin?: () => Promise<{plugin: object}|null>, isEnabled?: boolean}} [options]
 *   loadPlugin: 플러그인을 불러오는 함수. 바뀌면 다시 걸어서 모듈에 둔 함수를 넘긴다
 *   isEnabled: false 면 걸지 않는다 (로그인했을 때만 들을 때 등)
 * @returns {boolean} 리스너를 걸었는지
 */
export default function useAppPluginListener(eventName, listener, {loadPlugin = loadAppPlugin, isEnabled = true} = {}) {
    const listenerRef = useRef(listener);
    listenerRef.current = listener;
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        if (!isEnabled) return;

        let handle = null;
        let isUnmounted = false;

        const listen = async () => {
            const loadedPlugin = await loadPlugin();
            if (loadedPlugin === null) return;

            const {plugin} = loadedPlugin;
            const addedHandle = await plugin.addListener(eventName, event => listenerRef.current(event, plugin));

            // 리스너를 거는 사이 화면이 사라졌으면 바로 푼다
            if (isUnmounted) {
                addedHandle.remove();
                return;
            }
            handle = addedHandle;
            setIsListening(true);
        };

        listen();

        return () => {
            isUnmounted = true;
            handle?.remove();
            setIsListening(false);
        };
    }, [eventName, loadPlugin, isEnabled]);

    return isListening;
}
