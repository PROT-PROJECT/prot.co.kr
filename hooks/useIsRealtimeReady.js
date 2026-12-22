import {useSyncExternalStore} from "react";
import {getRealtimeReady, subscribeRealtimeReady} from "@/lib/util/realtime";

// 내 계정 채널에 붙어 새 메시지를 실시간으로 받는 중인지 (lib/util/realtime). 서버 렌더링과 웹소켓 서버 주소 값이 없는 환경(로컬)은 false 다
export default function useIsRealtimeReady() {
    return useSyncExternalStore(subscribeRealtimeReady, getRealtimeReady, () => false);
}
