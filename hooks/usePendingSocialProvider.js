import {useSyncExternalStore} from "react";
import {getPendingProvider} from "@/lib/util/socialLink";

const subscribe = () => () => {};

// 번호 로그인 뒤에 이을 간편 로그인의 공급자 ('kakao' | 'apple' | null). 저장소는 브라우저에서만 읽을 수 있어 서버 렌더에서는 null
export default function usePendingSocialProvider(guard) {
    return useSyncExternalStore(subscribe, () => getPendingProvider(guard), () => null);
}
