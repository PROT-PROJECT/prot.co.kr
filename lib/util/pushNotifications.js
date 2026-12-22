import notificationTargets from "@/lib/api/notificationTargets";
import pushTokensApi from "@/lib/api/pushTokensApi";
import trainerPushTokensApi from "@/lib/api/trainer/trainerPushTokensApi";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

/*
 * 기기 푸시 (15 알림 프론트 연동 3). Capacitor Push Notifications 플러그인(@capacitor/push-notifications)으로 알림 권한을 받고 FCM 기기 토큰을 받는다
 * 앱 안에서만 동작한다. 웹 브라우저(PC, 휴대폰 웹)와 플러그인이 없는 예전 앱 빌드에서는 플러그인을 null 로 보고 아무것도 하지 않는다
 * 앱에서 쓰려면 네이티브 앱 프로젝트에 같은 플러그인(npx cap sync)과 Firebase 설정을 넣어 다시 빌드해야 한다
 *   안드로이드: google-services.json
 *   iOS: Push Notifications 기능과 Firebase Messaging 으로 받은 FCM 토큰을 플러그인에 넘기는 AppDelegate. 플러그인은 iOS 에서 APNs 토큰을 주는데 서버(백엔드 app/Services/Fcm.php)는 FCM 토큰으로 보낸다 (12-10 에 넣음, native/README.md 의 푸시 알림)
 *   앱을 보고 있는 중에 온 푸시도 띄우려면 capacitor.config 의 plugins.PushNotifications.presentationOptions (예: ['badge', 'sound', 'alert']) 를 넣는다. 없으면 두 플랫폼 모두 앱이 앞에 있을 때는 띄우지 않는다
 * 안드로이드 12 이하는 알림 권한을 묻는 단계가 없어 플러그인이 늘 허용(granted)으로 답한다. 기기 설정에서 PROT 알림을 꺼도 앱은 알 수 없다
 */

// 가드별 기기 토큰 API. 회원 /api/push-tokens, 트레이너 /api/trainer/push-tokens
export const GUARD_PUSH_TOKEN_API = {
    api: pushTokensApi,
    trainer: trainerPushTokensApi,
};

// 가드별 알림 API 와 알림 목록, 요약 키 (알림 화면과 같은 notificationTargets). 푸시를 열면 그 알림을 읽음으로 바꾸고 두 키를 다시 받는다
export const GUARD_NOTIFICATION_TARGET = {
    api: notificationTargets.user,
    trainer: notificationTargets.trainer,
};

// 서버(Fcm.php 의 channel_id)가 보내는 안드로이드 알림 채널. 앱이 이 채널을 만들어 두지 않으면 FCM 기본 채널로 간다
// importance 4 는 안드로이드 IMPORTANCE_HIGH (소리를 내고 화면 위에 잠깐 띄운다), visibility 1 은 잠금화면에 내용까지 보인다 (서버도 priority HIGH, visibility PUBLIC 으로 보낸다)
// vibration 은 플러그인 기본값이 꺼짐이라 켜서 준다. 소리는 주지 않으면 기기 기본 알림음이다
// 채널은 한 번 만들면 앱에서 소리, 진동, 중요도를 바꿀 수 없다 (안드로이드). 바꾸려면 채널 id 를 바꿔야 하고 서버 channel_id 도 같이 바꾼다
const pushChannel = {id: 'default', name: '알림', importance: 4, visibility: 1, vibration: true};

// Push Notifications 플러그인을 {plugin} 에 담아 준다 (브라우저에서만 부른다). 앱이 아니거나 앱 빌드에 플러그인이 없으면 null (lib/util/nativePlugin)
export const loadPushPlugin = () => loadNativePlugin('PushNotifications', () => import("@capacitor/push-notifications"));

/*
 * 기기 알림 권한이 허용인지 묻기만 한다 (권한 창은 띄우지 않는다. 브라우저에서만 부른다)
 * 허용이면 true, 거절했거나 아직 묻지 않았으면 false, 플러그인이 없으면(웹, 예전 앱 빌드) null
 * 안드로이드 12 이하는 플러그인이 늘 허용으로 답해서 기기 설정에서 PROT 알림을 꺼도 true 다 (위 설명)
 */
export const checkPushPermission = async () => {
    const loadedPlugin = await loadPushPlugin();
    if (loadedPlugin === null) return null;

    const permission = await loadedPlugin.plugin.checkPermissions();
    return permission.receive === 'granted';
};

/*
 * 알림 권한을 받고 기기 토큰을 받아 오게 한다 (브라우저에서만 부른다)
 * 토큰은 플러그인의 registration 이벤트로 오고, 레이아웃의 AppPushNotifications 가 서버에 등록한다
 * 권한을 아직 묻지 않은 기기는 기기가 권한을 묻는다. 거절한 기기는 다시 묻지 않고 거절로 끝난다 (기기 설정에서 켜야 한다)
 * 권한을 받았으면 true, 거절했으면 false, 플러그인이 없으면(웹, 예전 앱 빌드) null
 */
export const registerPush = async () => {
    const loadedPlugin = await loadPushPlugin();
    if (loadedPlugin === null) return null;

    const pushNotifications = loadedPlugin.plugin;
    let permission = await pushNotifications.checkPermissions();
    if (permission.receive === 'prompt' || permission.receive === 'prompt-with-rationale') {
        permission = await pushNotifications.requestPermissions();
    }
    if (permission.receive !== 'granted') return false;

    // 안드로이드 8 미만은 알림 채널이 없어 플러그인이 UNAVAILABLE 로 거절한다. 그 기기는 채널 없이 받는다
    const {Capacitor} = await import("@capacitor/core");
    if (Capacitor.getPlatform() === 'android') {
        await pushNotifications.createChannel(pushChannel).catch(error => {
            if (error.code !== 'UNAVAILABLE') throw error;
        });
    }

    await pushNotifications.register();
    return true;
};

/*
 * 기기 알림 권한이 이미 허용일 때만 기기 토큰을 받아 오게 한다. 권한 창은 띄우지 않는다 (브라우저에서만 부른다)
 * 기기 설정에서 알림을 켜고 앱으로 돌아왔을 때 AppPushNotifications 가 부른다. 앱을 다시 켜지 않아도 이 기기로 푸시가 오게 한다
 * 허용이면 registerPush 로 받아 오게 한다 (이미 허용이라 권한 창이 뜨지 않는다)
 * 받아 오게 했으면 true, 허용이 아니면 false, 플러그인이 없으면(웹, 예전 앱 빌드) null
 */
export const registerPushIfPermitted = async () => {
    const isPushPermitted = await checkPushPermission();
    if (isPushPermitted !== true) return isPushPermitted;

    return registerPush();
};
