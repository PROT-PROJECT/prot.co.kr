'use client';

import {useEffect, useRef, useState, useSyncExternalStore} from "react";
import {useQuery} from "@tanstack/react-query";
import {useSelector} from "react-redux";
import LocationAgreementModal, {BEACON_AGREEMENT_TEXT} from "@/components/app/LocationAgreementModal";
import Toast, {useToast} from "@/components/app/Toast";
import {formatCheckInRewardToast, useCheckInResultModals} from "@/components/user/CheckInResultModals";
import {WorkoutStatus} from "@/enums/statuses";
import useAuth from "@/hooks/useAuth";
import useCheckIn from "@/hooks/useCheckIn";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import useAppPlatform from "@/hooks/useAppPlatform";
import useIsAppActive from "@/hooks/useIsAppActive";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {addRssiSample, checkBeaconAuthorization, getCenterBeacon, getNearestBeacon, hasBeaconAuthorization, isCheckInRssi, isWaitingWorkoutCheckIn, loadBeaconPlugin, requestBeaconAuthorization, requestWorkoutCheckIn, subscribeBeaconAuthorization, subscribeWorkoutCheckIn, subscribeWorkoutCheckInMissed, takeWorkoutCheckInRequest} from "@/lib/util/beacon";
import {BACKGROUND_REQUEST_CONFIG, BACKGROUND_REQUEST_HANDLING_401_CONFIG, CHECK_IN_NO_MEMBERSHIP_MESSAGE} from "@/lib/util/constants";
import {formatDate, isNetworkOrServerError, isRejectedWith} from "@/lib/util/utils";

const beaconRegionIdentifier = 'prot-center';

// 안드로이드에서 블루투스를 켰는지 보는 간격 (ms). 껐다가 바로 켜는 것을 놓치지 않게 짧게 둔다
const BLUETOOTH_CHECK_INTERVAL_MS = 1000;

// 입장이 실패한 뒤 다시 보낼 때까지 기다리는 시간 (ms)
const CHECK_IN_RETRY_DELAY_MS = 60 * 1000;

// 비콘과 상관없이 타이머로 다시 보내는 최대 횟수. 실패가 이어져도 하루 내내 1분마다 보내지 않게 한다
const CHECK_IN_TIMER_RETRY_LIMIT = 10;

// 회원권 없음 모달을 띄운 회원, 센터, 날짜를 적어두는 localStorage 키. 운동 중에 앱을 열 때마다 입장을 다시 보내서, 앱을 껐다 켜도 모달은 그날 한 번만 띄운다
const NO_MEMBERSHIP_SHOWN_STORAGE_KEY = 'check_in_no_membership_shown';

const CHECK_IN_REWARD_TOAST_DURATION_MS = 4000;

export default function AppBeaconCheckIn() {
    const {user: me, isAuthenticated} = useAuth();
    // 센터를 고르기 전이거나 지금 센터에 비콘 UUID 가 없으면 감지하지 않는다
    const centerId = isAuthenticated && me.center ? me.center.id : null;
    const centerBeacon = centerId !== null ? getCenterBeacon(me.center) : null;
    const {isLocationAgreed, agreeMutation} = useLocationAgreement();
    // 위치기반서비스 이용약관에 동의하기 전에는 권한을 묻지도, 감지하거나 보내지도 않는다
    const isEnabled = centerBeacon !== null && isLocationAgreed;
    const beaconUuid = isEnabled ? centerBeacon.uuid : null;
    // 번호를 비운 센터는 null 이라 그 UUID 비콘을 모두 잡고 번호 없이 입장을 보낸다
    const beaconMajor = isEnabled ? centerBeacon.major : null;

    // 앱을 내리면 감지를 멈춘다. 비콘이 없는 센터여도 듣는다. 앱을 내린 사이에 내 정보가 바뀌어(앱 복귀 때 받은 내 정보가 늦게 옴) 비콘이 생겼을 때 화면 뒤에서 권한을 묻거나 감지를 시작하지 않게 한다
    const isAppActive = useIsAppActive();
    // [운동 시작] 뒤 체크인을 기다리는 중인지. 기다리는 동안과 운동 중에만 감지한다. 서버 렌더링에는 기다리는 것이 없다
    const isWaitingCheckIn = useSyncExternalStore(subscribeWorkoutCheckIn, isWaitingWorkoutCheckIn, () => false);
    // 비콘 감지 권한을 받았는지 (lib/util/beacon 의 requestBeaconAuthorization 이 마지막으로 받은 상태). 서버 렌더링과 묻기 전에는 false 다
    //   허용으로 바뀌면 비콘 잡기를 다시 시작한다. 잡을지는 이 값이 아니라 잡기 전에 본 지금 권한으로 정한다 (위 주석)
    const isBeaconAuthorized = useSyncExternalStore(subscribeBeaconAuthorization, hasBeaconAuthorization, () => false);

    // 입장 시도의 회원, 센터, 날짜. isEnabled 일 때만 부른다
    const getCheckInKey = () => `${me.id}:${centerId}:${formatDate(new Date())}`;
    // 그날 입장을 보낸 회원, 센터, 날짜 (보내는 중, 입장됨, 거절, 다시 보낼 실패 모두). 운동 중 감지는 그날 보내기 전까지만 한다
    //   다시 보낼 실패는 타이머와 다음 [운동 시작] 이 보낸다. 앱을 껐다 켜면 비지만, 이미 입장한 날은 서버가 준 오늘 출석(is_checked_in)으로 감지하지 않는다
    const [sentCheckInKey, setSentCheckInKey] = useState(null);
    const isCheckInSentToday = isEnabled && sentCheckInKey === getCheckInKey();

    const platform = useAppPlatform();
    const isApp = platform === 'ios' || platform === 'android';
    // 내 정보를 이번에 연 페이지에서 서버 값으로 맞췄는지 (app/store 의 centerSyncedGuards)
    const isUserSynced = useSelector(state => state.app.centerSyncedGuards.api === true);
    /*
     * 운동 중인지와 지금 센터에 오늘 출석이 있는지 (GET /api/workouts/today 의 workout, is_checked_in). 비콘이 있는 센터의 앱에서만 받는다
     *   입장한 뒤에도 받아서, 그날 다시 [운동 시작] 을 누르면 오늘 출석이 있는 것을 보고 15초 동안 감지하지 않는다
     * 홈 운동 카드의 오늘 운동 키 아래에 둬서 운동 시작, 루틴 시작, 운동 끝에 홈 운동 카드와 같이 다시 받는다 (HomeWorkoutCard, UserRoutineList, WorkoutProgress, WorkoutTypeRecord)
     *   키는 나눈다. 레이아웃에서 같은 키를 쓰면 회원 홈의 서버 렌더링 값이 캐시에 들어가지 못하고(useServerQueryData), 화면 뒤 요청의 오류 처리가 홈 카드와 섞인다
     * 화면 뒤에서 받아서 실패해도 오류 화면, 알림을 띄우지 않는다. 401 은 다른 요청처럼 세션 만료 모달을 띄운다 (BACKGROUND_REQUEST_HANDLING_401_CONFIG)
     *   내 정보를 이번에 연 페이지에서 맞춘 뒤에만 받는다. 첫 화면(/)의 Splash 가 토큰이 무효면 모달 없이 온보딩을 보여주는 것과 부딪히지 않게 한다 (AppResumeRefetch 와 같다)
     * 앱 복귀 때 다시 받는다 (AppResumeRefetch 의 refetchStaleActiveQueries, staleTime 0)
     * 센터를 바꾸면 앞 센터의 값을 쓰지 않고 새로 받을 때까지 운동 중 감지를 하지 않는다 (공용 QueryProvider 의 placeholderData 를 끈다)
     * 응답이 없거나 서버 오류(5xx)로 받지 못하면 1분마다 다시 받는다. 받지 못하는 동안은 운동 중 감지를 하지 않아서, 헬스장 와이파이가 잠깐 끊겨도 이어서 찾게 한다
     *   실패를 바로 다시 받지(retry) 않는다. 홈 [운동 시작] 은 이 키까지 무효화하고 다 받을 때까지 기다려서(HomeWorkoutCard), 바로 다시 받으면 그동안 운동 시작 모달이 늦게 뜬다
     */
    const {data: checkInStatus} = useQuery({
        queryKey: [...todayWorkoutQueryKey, 'check-in', centerId],
        queryFn: () => workoutsApi.today({}, BACKGROUND_REQUEST_HANDLING_401_CONFIG).then(response => response.data.data),
        enabled: isEnabled && isApp && isUserSynced,
        staleTime: 0,
        placeholderData: undefined,
        refetchInterval: (query) => (query.state.status === 'error' && isNetworkOrServerError(query.state.error) ? CHECK_IN_RETRY_DELAY_MS : false),
    });
    // 받기 전에는 오늘 출석이 없다고 보고 [운동 시작] 뒤 15초는 감지한다. 운동 중 감지는 받은 값으로만 정한다
    const isCheckedInToday = checkInStatus !== undefined && checkInStatus.is_checked_in === 1;
    const isScanningDuringWorkout = isEnabled && !isCheckInSentToday && !isCheckedInToday && checkInStatus !== undefined && checkInStatus.status === WorkoutStatus.IN_PROGRESS;
    // 오늘 출석이 없을 때 기다리는 15초나 운동 중에 앱이 앞에 있으면 감지한다
    const isScanning = isEnabled && isAppActive && !isCheckedInToday && (isWaitingCheckIn || isScanningDuringWorkout);
    // 비콘 리스너는 한 번 걸어서 마지막 값을 읽는다
    const isScanningDuringWorkoutRef = useRef(isScanningDuringWorkout);
    isScanningDuringWorkoutRef.current = isScanningDuringWorkout;

    // 마지막 입장 시도 {key: 회원, 센터, 날짜, canRetry: 다시 보낼 실패인지(보내는 중이거나 그날 끝났으면 false), timerRetryCount: 타이머로 다시 보낸 횟수}
    // 회원과 센터마다 하루 한 번만 보내고, 다시 보낼 실패면 타이머나 다음 [운동 시작] 이 다시 보낸다
    // 레이아웃에 계속 떠 있어 로그아웃, 로그인 사이에도 남으므로 키에 회원을 넣는다 (같은 기기에서 다른 회원으로 로그인해도 그 회원의 입장을 보내고, 앞 회원의 재시도가 다음 회원으로 나가지 않게)
    const checkInAttemptRef = useRef(null);
    // 다시 보낼 실패 뒤 비콘과 상관없이 다시 보내는 타이머
    const retryTimerRef = useRef(null);

    const {showCheckedIn, showNoMembership, showBeaconNotFound, resultModals} = useCheckInResultModals();
    const rewardToast = useToast();
    const {checkIn} = useCheckIn({requestConfig: BACKGROUND_REQUEST_CONFIG});

    useEffect(() => () => clearTimeout(retryTimerRef.current), []);

    // 동의하지 않은 회원이 비콘 센터에서 운동을 시작하면 동의를 묻는다. 기다리는 시간이 지나도 모달은 답할 때까지 둔다
    const [isAskingAgreement, setIsAskingAgreement] = useState(false);
    const needsAgreement = isApp && centerBeacon !== null && !isLocationAgreed;
    useEffect(() => {
        if (needsAgreement && isWaitingCheckIn) setIsAskingAgreement(true);
    }, [needsAgreement, isWaitingCheckIn]);

    const agree = () => agreeMutation.mutate(undefined, {
        onSuccess: () => {
            setIsAskingAgreement(false);
            requestWorkoutCheckIn();
        },
    });

    // [운동 시작] 뒤 센터 비콘이 잡히지 않으면 출석하지 못했다고 알린다. 비콘이 있는 센터의 앱에서, 오늘 출석이 아직 없을 때만
    const onBeaconMissedRef = useRef(null);
    onBeaconMissedRef.current = () => {
        if (isEnabled && isApp && checkInStatus !== undefined && !isCheckedInToday) showBeaconNotFound();
    };
    useEffect(() => subscribeWorkoutCheckInMissed(() => onBeaconMissedRef.current()), []);

    const sendCheckIn = ({detectedBeacon, retryKey = null, isDuringWorkout = false}) => {
        if (!isEnabled) return;

        const checkInKey = getCheckInKey();
        if (retryKey !== null && retryKey !== checkInKey) return;

        const lastAttempt = checkInAttemptRef.current;
        const isSameDayAttempt = lastAttempt !== null && lastAttempt.key === checkInKey;
        // 보내는 중이거나 그날 끝났다. 다시 보낼 실패면 [운동 시작] 은 타이머를 기다리지 않고 보낸다
        if (isSameDayAttempt && (!lastAttempt.canRetry || isDuringWorkout)) return;

        // [운동 시작] 으로 보내면 타이머 횟수를 처음부터 센다
        const timerRetryCount = retryKey !== null && isSameDayAttempt ? lastAttempt.timerRetryCount + 1 : 0;
        const attempt = {key: checkInKey, canRetry: false, timerRetryCount};
        checkInAttemptRef.current = attempt;
        setSentCheckInKey(checkInKey);
        clearTimeout(retryTimerRef.current);

        checkIn({beacon_uuid: beaconUuid, beacon_major: beaconMajor, beacon_minor: detectedBeacon.minor, beacon_rssi: detectedBeacon.rssi}, {
            onSuccess: (createdCheckIn) => {
                if (retryKey !== null) showCheckedIn(createdCheckIn);
                else rewardToast.show(formatCheckInRewardToast(createdCheckIn.reward), CHECK_IN_REWARD_TOAST_DURATION_MS);
            },
            onError: (error) => {
                console.error('비콘 체크인을 하지 못했습니다.', error);

                const isNoMembership = isRejectedWith(error, CHECK_IN_NO_MEMBERSHIP_MESSAGE);
                if (isNoMembership && localStorage.getItem(NO_MEMBERSHIP_SHOWN_STORAGE_KEY) !== checkInKey) {
                    localStorage.setItem(NO_MEMBERSHIP_SHOWN_STORAGE_KEY, checkInKey);
                    showNoMembership();
                }

                const isRetryable = isNoMembership || isNetworkOrServerError(error);
                if (!isRetryable) return;

                attempt.canRetry = true;
                // 횟수를 다 쓰면 다시 운동을 시작할 때만 보낸다
                if (timerRetryCount < CHECK_IN_TIMER_RETRY_LIMIT) {
                    retryTimerRef.current = setTimeout(() => sendCheckInRef.current({detectedBeacon, retryKey: checkInKey}), CHECK_IN_RETRY_DELAY_MS);
                }
            },
        });
    };

    // 플러그인 리스너는 한 번 걸고 회차마다 마지막 함수를 부른다
    const sendCheckInRef = useRef(sendCheckIn);
    sendCheckInRef.current = sendCheckIn;

    // 위치 권한은 앱이 앞에 올 때 묻는다 (위 주석). 받은 상태가 허용으로 바뀌면 잡기를 다시 시작하고(isBeaconAuthorized), 비콘을 잡는 동안에는 묻지 않는다
    useEffect(() => {
        if (!isEnabled || !isAppActive) return;

        // 플러그인을 불러오는 사이 앱을 내렸으면 화면 뒤에서 묻지 않는다
        let isStopped = false;
        loadBeaconPlugin()
            .then(loadedPlugin => (loadedPlugin === null || isStopped ? null : requestBeaconAuthorization(loadedPlugin.plugin)))
            .catch(error => console.error('비콘 감지 권한을 묻지 못했습니다.', error));

        return () => {
            isStopped = true;
        };
    }, [isEnabled, isAppActive]);

    // [운동 시작] 뒤 기다리는 15초와 운동 중에 그날 입장을 보내기 전까지 센터 비콘을 잡는다. 입장을 보냈거나 둘 다 끝나면 isScanning 이 false 가 되어 멈춘다
    // 권한이 없어 잡지 못한 채 권한 창에서 허용하면 받은 권한 상태가 바뀌어(isBeaconAuthorized) 처음부터 다시 잡는다
    useEffect(() => {
        if (!isScanning) return;

        const region = beaconMajor === null
            ? {identifier: beaconRegionIdentifier, uuid: beaconUuid}
            : {identifier: beaconRegionIdentifier, uuid: beaconUuid, major: beaconMajor};
        // 회차마다 가장 센 센터 비콘의 최근 신호 세기 [{rssi, receivedAt}] (lib/util/beacon 의 addRssiSample). 잡기를 다시 시작하면(앱 복귀 등) 처음부터 모은다
        let rssiSamples = [];
        let plugin = null;
        let listenerHandle = null;
        let isStopped = false;
        // 비콘 잡기를 켰는지. 켠 잡기만 멈춘다
        let isRanging = false;
        let bluetoothTimer = null;

        const stopRanging = () => plugin.stopRangingBeaconsInRegion(region).catch(error => console.error('비콘 감지를 멈추지 못했습니다.', error));

        /*
         * 안드로이드는 블루투스가 꺼진 동안 켠 잡기가 블루투스를 켜도 살아나지 않는다 (감지 라이브러리 AltBeacon 이 스캔을 시작하지 못하고도 시작한 것으로 남긴다)
         * 빠른 설정에서 켜면 앱을 내린 것도 아니라서 다시 잡을 계기가 없다. 그래서 꺼져 있다가 켜지면 잡기를 껐다가 다시 켠다
         * wasEnabledAtStart: 잡기를 켜기 전에 블루투스가 켜져 있었는지
         */
        const watchBluetooth = (wasEnabledAtStart) => {
            let wasEnabled = wasEnabledAtStart;

            const restartRangingWhenTurnedOn = async () => {
                const {enabled} = await plugin.isBluetoothEnabled();
                const isTurnedOn = enabled && !wasEnabled;
                wasEnabled = enabled;
                if (!isTurnedOn || isStopped) return;

                await stopRanging();
                if (!isStopped) await plugin.startRangingBeaconsInRegion(region);
            };

            bluetoothTimer = setInterval(
                () => restartRangingWhenTurnedOn().catch(error => console.error('블루투스를 켠 뒤 비콘 감지를 다시 시작하지 못했습니다.', error)),
                BLUETOOTH_CHECK_INTERVAL_MS,
            );
        };

        const handleRange = ({beacons}) => {
            // 리스너를 푼 뒤에 늦게 온 회차는 버린다 (센터를 바꾼 순간 옛 센터 신호로 입장하지 않게)
            if (isStopped) return;
            // 안드로이드는 비콘이 없어도 회차마다 빈 목록을 보낸다
            const nearestBeacon = getNearestBeacon(beacons);
            if (nearestBeacon === null) return;

            // 최근 신호 세기 평균이 기준(약 5m) 이상일 때만 입장한다. 멀리서 약하게 잡힌 신호로는 입장하지 않는다 (사용자 지시 12-15)
            rssiSamples = addRssiSample(rssiSamples, nearestBeacon.rssi, Date.now());
            if (!isCheckInRssi(rssiSamples)) return;

            const detectedBeacon = {minor: nearestBeacon.minor, rssi: nearestBeacon.rssi};
            // [운동 시작] 뒤 기다리던 것이면 다시 보낼 실패여도 다시 보내고, 운동 중 감지는 그날 아직 보내지 않았을 때만 보낸다
            if (takeWorkoutCheckInRequest()) {
                sendCheckInRef.current({detectedBeacon});
            } else if (isScanningDuringWorkoutRef.current) {
                sendCheckInRef.current({detectedBeacon, isDuringWorkout: true});
            }
        };

        const start = async () => {
            const loadedPlugin = await loadBeaconPlugin();
            if (loadedPlugin === null || isStopped) return;
            plugin = loadedPlugin.plugin;

            // 잡기 전에 지금 권한을 본다. 여기서는 묻지 않는다 (권한 창이 위 권한 묻기와 겹칠 수 있다)
            const isAuthorized = await checkBeaconAuthorization(plugin);
            if (!isAuthorized || isStopped) return;

            listenerHandle = await plugin.addListener('didRangeBeacons', handleRange);

            // 리스너를 거는 사이 앱을 내렸거나 기다림과 운동이 끝났으면 바로 푼다
            if (isStopped) {
                listenerHandle.remove();
                return;
            }

            // 아이폰은 보지 않는다. 상태를 물으면 블루투스 권한 창이 뜨고, 제어 센터나 설정에서 블루투스를 켜고 돌아오면 앱이 다시 활성화되어(appStateChange) 기다리는 시간 안이거나 운동 중이면 처음부터 다시 잡는다
            const {Capacitor} = await import("@capacitor/core");
            const bluetooth = Capacitor.getPlatform() === 'android' ? await plugin.isBluetoothEnabled() : null;

            await plugin.startRangingBeaconsInRegion(region);
            isRanging = true;

            // 잡기를 켜는 사이 정리가 먼저 돌아 멈추지 못했으므로 여기서 멈춘다 (로그아웃, 앱 내림, 입장을 보냄 등)
            if (isStopped) {
                stopRanging();
                return;
            }

            if (bluetooth !== null) watchBluetooth(bluetooth.enabled);
        };

        start().catch(error => console.error('비콘 감지를 시작하지 못했습니다.', error));

        return () => {
            isStopped = true;
            clearInterval(bluetoothTimer);
            if (listenerHandle !== null) listenerHandle.remove();
            if (isRanging) stopRanging();
        };
    }, [isScanning, beaconUuid, beaconMajor, isBeaconAuthorized]);

    return (
        <>
            {resultModals}
            <LocationAgreementModal
                isOpen={isAskingAgreement && needsAgreement}
                onClose={() => setIsAskingAgreement(false)}
                onAgree={agree}
                isAgreePending={agreeMutation.isPending}
                {...BEACON_AGREEMENT_TEXT}
            />
            <Toast toast={rewardToast} isMultiline className="z-[60] bottom-[calc(150.571px+env(safe-area-inset-bottom))]"/>
        </>
    );
}
