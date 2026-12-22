import axiosInstance from "@/lib/util/axiosInstance";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";

/*
 * 채팅 실시간 연결 (웹소켓, 정해야할것 12-B). 백엔드의 Reverb 웹소켓 서버에 Laravel Echo 로 붙는다
 * 로그인한 동안 내 계정 채널 하나(회원 users.{id}, 트레이너 trainers.{id}, 대표 owners.{id})만 듣는다 (AppRealtimeMessages)
 *   서버는 새 메시지를 참여한 계정 채널로 보낸다 (백엔드 MessageSent, 채널 권한은 routes/channels.php)
 *   채널 인증은 그 가드의 broadcasting/auth 로 받는다. axiosInstance 가 주소로 그 가드 토큰을 붙인다
 * 웹소켓 서버 주소 값(NEXT_PUBLIC_REVERB_*)이 없는 환경(로컬)은 붙지 않는다
 * 채널에 붙어 있는 동안만 실시간이다 (useIsRealtimeReady). 연결이 끊기거나 채널 인증이 실패하면 대화 화면이 몇 초마다 다시 받는다 (useConversationMessages)
 */

// 가드마다 내 계정 채널 이름 앞부분과 채널 인증 주소 (백엔드 routes/channels.php, routes/api.php)
const GUARD_CHANNELS = {
    api: {channelPrefix: 'users', authPath: '/api/broadcasting/auth'},
    trainer: {channelPrefix: 'trainers', authPath: '/api/trainer/broadcasting/auth'},
    owner: {channelPrefix: 'owners', authPath: '/api/owner/broadcasting/auth'},
};

// 웹소켓 서버 주소 값. 빌드할 때 들어간다 (.env.local 의 NEXT_PUBLIC_REVERB_*)
const REVERB_APP_KEY = process.env.NEXT_PUBLIC_REVERB_APP_KEY;
const REVERB_HOST = process.env.NEXT_PUBLIC_REVERB_HOST;
const REVERB_PORT = Number(process.env.NEXT_PUBLIC_REVERB_PORT);
const REVERB_SCHEME = process.env.NEXT_PUBLIC_REVERB_SCHEME;

// 앱 채널 이름(private-users.1)의 채널 인증 주소
const getAuthPath = (channelName) => Object.values(GUARD_CHANNELS).find(({channelPrefix}) => channelName.startsWith(`private-${channelPrefix}.`)).authPath;

// 채널 인증은 화면 뒤에서 보내는 요청이라 실패해도 오류 화면, 알림, 세션 만료 모달을 띄우지 않는다. 채널에 붙지 못하면 대화 화면이 몇 초마다 다시 받는다
const authorizeChannel = ({socketId, channelName}, callback) => {
    axiosInstance.post(getAuthPath(channelName), {socket_id: socketId, channel_name: channelName}, BACKGROUND_REQUEST_CONFIG)
        .then(response => callback(null, response.data))
        .catch(error => callback(error, null));
};

// Laravel Echo. 웹소켓 서버 주소 값이 있는 환경에서 처음 채널을 들을 때 Echo 와 Pusher 클라이언트를 받아 만든다 (서버 렌더링에서는 부르지 않는다)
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
        // 전역 axios 같은 다른 요청에 웹소켓 연결 id 헤더를 붙이지 않는다
        withoutInterceptors: true,
        channelAuthorization: {customHandler: authorizeChannel},
    }));

    return echoPromise;
};

// 내 계정 채널에 붙어 있는지와 바뀔 때 부를 함수들 (useIsRealtimeReady)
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

/*
 * 그 가드의 내 계정 채널을 듣는다. 돌려주는 함수로 그만 듣는다
 * onMessageSent({conversation_id, message_id}): 새 메시지가 저장됐다 (백엔드 MessageSent 의 message.sent)
 * onSubscribed: 채널에 붙을 때마다(처음, 끊겼다 다시 붙을 때) 부른다. 붙기 전과 끊긴 사이에 온 메시지를 다시 받는 데 쓴다
 *   연결이 다시 붙으면 Pusher 클라이언트가 채널에 다시 붙는다
 */
export const listenAccountChannel = (guard, accountId, {onMessageSent, onSubscribed}) => {
    if (!REVERB_APP_KEY) return () => {};

    const channelName = `${GUARD_CHANNELS[guard].channelPrefix}.${accountId}`;
    let isStopped = false;
    let stopListening = null;

    loadEcho().then(echo => {
        if (isStopped) return;

        // 연결이 끊기면 채널에 다시 붙을 때까지 실시간이 아니다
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
