import {useSyncExternalStore} from "react";
import {getRealtimeReady, subscribeRealtimeReady} from "@/lib/util/realtime";

export default function useIsRealtimeReady() {
    return useSyncExternalStore(subscribeRealtimeReady, getRealtimeReady, () => false);
}
