import notificationTargets from "@/lib/api/notificationTargets";
import pushTokensApi from "@/lib/api/pushTokensApi";
import trainerPushTokensApi from "@/lib/api/trainer/trainerPushTokensApi";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

export const GUARD_PUSH_TOKEN_API = {
    api: pushTokensApi,
    trainer: trainerPushTokensApi,
};

export const GUARD_NOTIFICATION_TARGET = {
    api: notificationTargets.user,
    trainer: notificationTargets.trainer,
};

const pushChannel = {id: 'default', name: '알림', importance: 4, visibility: 1, vibration: true};

export const loadPushPlugin = () => loadNativePlugin('PushNotifications', () => import("@capacitor/push-notifications"));

export const checkPushPermission = async () => {
    const loadedPlugin = await loadPushPlugin();
    if (loadedPlugin === null) return null;

    const permission = await loadedPlugin.plugin.checkPermissions();
    return permission.receive === 'granted';
};

export const registerPush = async () => {
    const loadedPlugin = await loadPushPlugin();
    if (loadedPlugin === null) return null;

    const pushNotifications = loadedPlugin.plugin;
    let permission = await pushNotifications.checkPermissions();
    if (permission.receive === 'prompt' || permission.receive === 'prompt-with-rationale') {
        permission = await pushNotifications.requestPermissions();
    }
    if (permission.receive !== 'granted') return false;

    const {Capacitor} = await import("@capacitor/core");
    if (Capacitor.getPlatform() === 'android') {
        await pushNotifications.createChannel(pushChannel).catch(error => {
            if (error.code !== 'UNAVAILABLE') throw error;
        });
    }

    await pushNotifications.register();
    return true;
};

export const registerPushIfPermitted = async () => {
    const isPushPermitted = await checkPushPermission();
    if (isPushPermitted !== true) return isPushPermitted;

    return registerPush();
};
