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

export default function AppPushNotifications({guard}) {
    const {tokenKey, homePath} = AUTH_GUARDS[guard];
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    const {openInCenter} = useOpenInTrainerCenter();

    const [isSignedInOnOpen] = useState(() => token !== null);

    const notificationTarget = GUARD_NOTIFICATION_TARGET[guard];

    const refetchNotifications = () => Promise.all([notificationTarget.listQueryKey, notificationTarget.summaryQueryKey].map(queryKey => queryClient.invalidateQueries({queryKey})));

    const readOpenedNotification = (notificationId) => {
        if (notificationId === undefined) return;

        notificationTarget.api.read(notificationId, {}, BACKGROUND_REQUEST_CONFIG)
            .then(() => refetchNotifications())
            .catch(error => console.error('푸시로 연 알림을 읽음으로 바꾸지 못했습니다.', error));
    };

    useAppPluginListener('pushNotificationReceived', ({data}) => {
        if (data.notification_id === undefined) return;

        refetchNotifications();
    }, {loadPlugin: loadPushPlugin});

    useAppPluginListener('pushNotificationActionPerformed', ({notification}) => {
        window.dispatchEvent(new Event(APP_PUSH_OPEN_EVENT));
        const path = getSafeRedirectPath(notification.data.url, homePath);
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

    const isTokenErrorListening = useAppPluginListener('registrationError', error => {
        console.error('기기 푸시 토큰을 받지 못했습니다.', error);
    }, tokenListenerOptions);

    const isReadyToRegister = isTokenListening && isTokenErrorListening;

    const isPushPermittedRef = useRef(null);

    useEffect(() => {
        if (!isReadyToRegister) return;

        registerPush().then(isGranted => {
            isPushPermittedRef.current = isGranted;
        });
    }, [isReadyToRegister]);

    useAppPluginListener('appStateChange', ({isActive}) => {
        if (!isActive || isPushPermittedRef.current !== false) return;

        registerPushIfPermitted().then(isGranted => {
            isPushPermittedRef.current = isGranted;
        });
    }, {isEnabled: isReadyToRegister});

    return null;
}
