import axiosInstance from "@/lib/util/axiosInstance";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";

const GUARD_CHANNELS = {
    api: {channelPrefix: 'users', authPath: '/api/broadcasting/auth'},
    trainer: {channelPrefix: 'trainers', authPath: '/api/trainer/broadcasting/auth'},
    owner: {channelPrefix: 'owners', authPath: '/api/owner/broadcasting/auth'},
};

const REVERB_APP_KEY = process.env.NEXT_PUBLIC_REVERB_APP_KEY;
const REVERB_HOST = process.env.NEXT_PUBLIC_REVERB_HOST;
const REVERB_PORT = Number(process.env.NEXT_PUBLIC_REVERB_PORT);
const REVERB_SCHEME = process.env.NEXT_PUBLIC_REVERB_SCHEME;

const getAuthPath = (channelName) => Object.values(GUARD_CHANNELS).find(({channelPrefix}) => channelName.startsWith(`private-${channelPrefix}.`)).authPath;

const authorizeChannel = ({socketId, channelName}, callback) => {
    axiosInstance.post(getAuthPath(channelName), {socket_id: socketId, channel_name: channelName}, BACKGROUND_REQUEST_CONFIG)
        .then(response => callback(null, response.data))
        .catch(error => callback(error, null));
};

let echoPromise = null;

const loadEcho = () => {
    echoPromise ??= Promise.all([import('laravel-echo'), import('pusher-js')]).then(([{default: Echo}, {default: Pusher}]) => new Echo({
        broadcaster: 'reverb',
        Pusher,
        key: REVERB_APP_KEY,
        wsHost: REVERB_HOST,
        wsPort: REVERB_PORT,
        wssPort: REVERB_PORT,
        forceTLS: REVERB_SCHEME === 'https',
        enabledTransports: ['ws', 'wss'],
        withoutInterceptors: true,
        channelAuthorization: {customHandler: authorizeChannel},
    }));

    return echoPromise;
};

let isReady = false;
const readyListeners = new Set();

const setReady = (nextIsReady) => {
    if (isReady === nextIsReady) return;
    isReady = nextIsReady;
    readyListeners.forEach(listener => listener());
};

export const subscribeRealtimeReady = (listener) => {
    readyListeners.add(listener);
    return () => readyListeners.delete(listener);
};

export const getRealtimeReady = () => isReady;

export const listenAccountChannel = (guard, accountId, {onMessageSent, onSubscribed}) => {
    if (!REVERB_APP_KEY) return () => {};

    const channelName = `${GUARD_CHANNELS[guard].channelPrefix}.${accountId}`;
    let isStopped = false;
    let stopListening = null;

    loadEcho().then(echo => {
        if (isStopped) return;

        const stopWatchingConnection = echo.connector.onConnectionChange(status => {
            if (status !== 'connected') setReady(false);
        });

        echo.private(channelName)
            .subscribed(() => {
                setReady(echo.connectionStatus() === 'connected');
                onSubscribed();
            })
            .error(error => {
                setReady(false);
                console.error('실시간 채널에 붙지 못했습니다.', error);
            })
            .listen('.message.sent', onMessageSent);

        stopListening = () => {
            stopWatchingConnection();
            echo.leave(channelName);
            setReady(false);
        };
    }).catch(error => console.error('실시간 연결을 준비하지 못했습니다.', error));

    return () => {
        isStopped = true;
        if (stopListening !== null) stopListening();
    };
};
