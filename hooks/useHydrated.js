import {useSyncExternalStore} from "react";

const emptySubscribe = () => () => {};

// 하이드레이션이 끝났는지. 서버 렌더와 하이드레이션 렌더에서는 false 이고, 그 뒤와 하이드레이션 뒤에 새로 그리는 컴포넌트에서는 true 다 (useAuth 의 isAuthenticated 와 같은 방식)
export default function useHydrated() {
    return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
