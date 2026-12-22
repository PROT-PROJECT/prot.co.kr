import {useEffect, useState} from "react";
import useAppPluginListener, {loadAppPlugin} from "@/hooks/useAppPluginListener";

// 앱이 화면에 떠 있는지 (Capacitor App 플러그인의 appStateChange). 웹 브라우저에서는 늘 true 다
// 앱이 열리자마자 화면을 그리려고 true 로 시작하고, 이벤트를 듣기 시작하면 지금 상태를 한 번 묻는다
//   App 플러그인은 appStateChange 를 남겨두지 않아서, 웹이 열리는 사이 앱을 내리면 그 이벤트는 듣기 전에 지나가 오지 않는다
//   이벤트를 듣기 전에 물으면 그사이 바뀐 상태를 놓친다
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
