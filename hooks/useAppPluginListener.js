import {useEffect, useRef, useState} from "react";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

export const loadAppPlugin = () => loadNativePlugin('App', () => import("@capacitor/app"));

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
