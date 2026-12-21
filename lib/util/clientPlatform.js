import {Capacitor} from "@capacitor/core";
import {ClientPlatform} from "@/enums/types";

const clientPlatformByCapacitorPlatform = {
    ios: ClientPlatform.IOS,
    android: ClientPlatform.ANDROID,
    web: ClientPlatform.WEB,
};

export const getClientPlatform = () => clientPlatformByCapacitorPlatform[Capacitor.getPlatform()];
