'use client';

import {useEffect, useRef, useState} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {useDispatch, useSelector} from "react-redux";
import {actions} from "@/app/store";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import useOpenInTrainerCenter from "@/hooks/useOpenInTrainerCenter";
import {APP_PUSH_OPEN_EVENT, AUTH_GUARDS, BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {confirmLeave} from "@/lib/util/overlayStack";
import {GUARD_NOTIFICATION_TARGET, GUARD_PUSH_TOKEN_API, loadPushPlugin, registerPush, registerPushIfPermitted} from "@/lib/util/pushNotifications";
import {getSafeRedirectPath} from "@/lib/util/utils";

/*
 * 기기 푸시 (15 알림 프론트 연동 3). 회원앱, 트레이너앱 레이아웃이 그린다
 * 로그인한 채로 앱을 열면 알림 권한을 받고 기기 토큰을 받아 그 앱의 기기 토큰 API(회원 POST /api/push-tokens, 트레이너 POST /api/trainer/push-tokens)로 등록한다
 *   로그인 직후도 로그인이 페이지를 새로 열어서 새로 연 페이지에서 등록한다 (useAuth 의 login)
 *   권한을 아직 묻지 않은 기기는 이때 기기가 묻는다 (안드로이드 12 이하는 묻지 않고 늘 허용이다, lib/util/pushNotifications)
 *   토큰이 새로 오면(registration 이벤트) 다시 등록한다. 서버는 같은 토큰을 한 행으로 두고, 다른 계정이 쓰던 기기면 이 계정으로 옮긴다
 *   열 때 거절하면 토큰을 받아 오게 하지 않는다 (register 를 부르지 않는다). 기기 설정에서 알림을 켜고 앱으로 돌아오면(App 플러그인 appStateChange) 그때 받아 오게 한다 (registerPushIfPermitted)
 *     안드로이드는 처음 설치해 연 때 플러그인이 뜬 뒤 FCM 이 토큰을 새로 만들면, 플러그인이 register 없이도 registration 이벤트로 주고 리스너를 걸 때까지 들고 있어서 거절해도 등록된다 (12-09 에뮬레이터 확인). 플러그인이 뜨기 전에 만든 토큰은 버려진다
 *     돌아올 때마다 받지 않고 마지막으로 본 권한이 거절일 때만 받는다. 받을 때마다 서버에 등록 요청이 가기 때문이다
 *     안드로이드는 기기 설정에서 권한을 빼면 앱을 끝내서, 다음에 열 때 registerPush 결과로 마지막으로 본 권한을 다시 정한다 (12-09 에뮬레이터 확인)
 *     iOS 는 AppDelegate 가 APNs 토큰으로 받은 FCM 토큰을 플러그인에 넘겨 registration 이벤트로 온다 (12-10). 푸시 기능이 든 서명(TestFlight, App Store)에서만 오고, 기기에서 확인하지 않았다
 *   받은 토큰은 로그아웃할 때 서버에서 지우려고 redux 에 둔다 (LogoutMenuButton)
 * 푸시를 누르면 서버가 실어 보낸 주소(data.url: 그 알림이 가리키는 화면. 대화, 게시글, PT 예약, 루틴, 회원 만족도, 갈 곳이 없으면 알림 화면)로 옮긴다
 *   알림 화면에 남긴 알림이면(data.notification_id) 그 알림을 읽음으로 바꾼다 (알림 카드를 누를 때와 같다). 화면 이동과 따로 보내고 실패해도 알림을 띄우지 않는다
 *   트레이너앱은 그 화면이 지금 센터만 여는 화면이면 서버가 그 센터(data.center_id)를 같이 실어, 지금 센터가 아니면 그 센터를 고른 뒤 옮긴다 (알림 카드와 같다, 정해야할것 트레이너연동-28)
 *     트레이너앱 레이아웃은 이 부품을 TrainerUserSync 안에 그려, 센터 고르기가 내 정보 맞추기를 기다린다 (useSelectTrainerCenterMutation)
 *   저장하지 않은 수정이 있는 화면이면 옮기기 전에 나갈지 묻는다 (useLeaveConfirm). 계속 편집하기를 고르면 옮기지 않고 그 알림도 읽지 않은 채로 둔다
 *   앱이 꺼져 있을 때 눌러서 앱이 열려도 플러그인이 그 동작을 들고 있다가 리스너를 걸 때 준다
 * 앱을 보고 있는 중에 알림 화면에 남긴 알림의 푸시가 오면(pushNotificationReceived) 알림 목록과 홈 종 아이콘 점을 다시 받는다
 * 플러그인 이벤트는 useAppPluginListener 로 듣는다. 앱 안에서만 동작하고 웹 브라우저와 플러그인이 없는 예전 앱 빌드에서는 아무것도 하지 않는다
 */

// guard: 'api' 회원앱, 'trainer' 트레이너앱
export default function AppPushNotifications({guard}) {
    const {tokenKey, homePath} = AUTH_GUARDS[guard];
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    // 회원앱 푸시는 센터를 싣지 않아 고르지 않는다
    const {openInCenter} = useOpenInTrainerCenter();

    // 페이지를 열 때 로그인돼 있었는지 (쿠키의 토큰). 처음 그릴 때 한 번만 본다
    // 로그인 화면에서 로그인하면 토큰이 생기고 0.2초 뒤 페이지를 새로 연다 (useAuth 의 login). 그 사이 로그인 화면에서 권한을 묻지 않고 새로 연 페이지에서 등록한다
    const [isSignedInOnOpen] = useState(() => token !== null);

    // 그 앱의 알림 API 와 알림 목록, 요약 쿼리 키
    const notificationTarget = GUARD_NOTIFICATION_TARGET[guard];

    // 알림 화면 목록과 홈 종 아이콘 점(알림 요약)을 다시 받는다
    const refetchNotifications = () => Promise.all([notificationTarget.listQueryKey, notificationTarget.summaryQueryKey].map(queryKey => queryClient.invalidateQueries({queryKey})));

    // 연 푸시의 알림을 읽음으로 바꾸고 알림 화면과 홈 종 아이콘 점을 다시 받는다. 메시지처럼 알림 화면에 남기지 않는 푸시는 알림 id 가 없다
    // 로그인하지 않았으면 서버가 거절하고, 다른 실패도 화면을 막지 않게 콘솔에만 남긴다
    const readOpenedNotification = (notificationId) => {
        if (notificationId === undefined) return;

        notificationTarget.api.read(notificationId, {}, BACKGROUND_REQUEST_CONFIG)
            .then(() => refetchNotifications())
            .catch(error => console.error('푸시로 연 알림을 읽음으로 바꾸지 못했습니다.', error));
    };

    // 앱을 보고 있는 중에 알림 화면에 남긴 알림의 푸시가 오면 알림 화면과 홈 종 아이콘 점을 다시 받는다. 홈을 보고 있어도 새 알림 점이 바로 보인다
    useAppPluginListener('pushNotificationReceived', ({data}) => {
        if (data.notification_id === undefined) return;

        refetchNotifications();
    }, {loadPlugin: loadPushPlugin});

    // 푸시를 눌렀을 때는 로그인하지 않았어도 옮긴다. 로그인이 필요한 주소면 그 화면이 로그인으로 보낸다. 다른 사이트 주소는 열지 않고 그 앱 홈으로 보낸다
    // 회원앱 첫 화면 스플래쉬가 내 정보를 받은 뒤 홈으로 옮기면 푸시가 연 화면을 덮어서, 옮기기 전에 알려 그 이동을 멈춘다 (Splash)
    useAppPluginListener('pushNotificationActionPerformed', ({notification}) => {
        window.dispatchEvent(new Event(APP_PUSH_OPEN_EVENT));
        const path = getSafeRedirectPath(notification.data.url, homePath);
        // FCM data 값은 글자다. 센터를 싣지 않은 푸시에는 이 키가 없다
        const centerId = notification.data.center_id === undefined ? null : Number(notification.data.center_id);

        confirmLeave().then(isConfirmed => {
            if (!isConfirmed) return;

            readOpenedNotification(notification.data.notification_id);
            openInCenter(path, centerId);
        });
    }, {loadPlugin: loadPushPlugin});

    const tokenListenerOptions = {loadPlugin: loadPushPlugin, isEnabled: isSignedInOnOpen};

    const isTokenListening = useAppPluginListener('registration', ({value}) => {
        dispatch(actions.setPushToken(value));
        GUARD_PUSH_TOKEN_API[guard].store({token: value}, BACKGROUND_REQUEST_CONFIG)
            .catch(error => console.error('기기 푸시 토큰을 등록하지 못했습니다.', error));
    }, tokenListenerOptions);

    // 기기가 FCM 토큰을 받지 못했다 (Firebase 설정이 빠진 앱 빌드 등). 사용자가 할 수 있는 일이 없어 알림 없이 콘솔에 남긴다
    const isTokenErrorListening = useAppPluginListener('registrationError', error => {
        console.error('기기 푸시 토큰을 받지 못했습니다.', error);
    }, tokenListenerOptions);

    // 토큰 이벤트는 register() 를 부르기 전에 걸어야 받아서 두 리스너를 다 건 뒤 등록한다 (iOS 플러그인은 리스너가 없을 때 온 토큰을 들고 있지 않는다)
    const isReadyToRegister = isTokenListening && isTokenErrorListening;

    // 마지막으로 본 기기 알림 권한. 허용이면 true, 거절이면 false, 아직 결과가 없거나 registerPush 가 실패했으면 null
    const isPushPermittedRef = useRef(null);

    useEffect(() => {
        if (!isReadyToRegister) return;

        registerPush().then(isGranted => {
            isPushPermittedRef.current = isGranted;
        });
    }, [isReadyToRegister]);

    // 열 때 거절했던 기기가 기기 설정에서 알림을 켜고 돌아오면 토큰을 받는다. 열 때 묻는 중(null)이거나 이미 허용(true)이면 받지 않는다
    useAppPluginListener('appStateChange', ({isActive}) => {
        if (!isActive || isPushPermittedRef.current !== false) return;

        registerPushIfPermitted().then(isGranted => {
            isPushPermittedRef.current = isGranted;
        });
    }, {isEnabled: isReadyToRegister});

    return null;
}
