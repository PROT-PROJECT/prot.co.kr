import {useEffect, useState} from "react";
import useAppPluginListener, {loadAppPlugin} from "@/hooks/useAppPluginListener";

export default function useIsAppActive() {
    const [isAppActive, setIsAppActive] = useState(true);

    const isListening = useAppPluginListener('appStateChange', ({isActive}) => setIsAppActive(isActive));

    useEffect(() => {
        if (!isListening) return;

        loadAppPlugin()
            .then(({plugin}) => plugin.getState())
            .then(({isActive}) => setIsAppActive(isActive))
            .catch(error => console.error('앱이 떠 있는지 확인하지 못했습니다.', error));
    }, [isListening]);

    return isAppActive;
}
