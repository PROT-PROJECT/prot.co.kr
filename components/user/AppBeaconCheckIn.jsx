'use client';

import {useEffect, useRef, useState, useSyncExternalStore} from "react";
import {useQuery} from "@tanstack/react-query";
import {useSelector} from "react-redux";
import LocationAgreementModal from "@/components/app/LocationAgreementModal";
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

const BLUETOOTH_CHECK_INTERVAL_MS = 1000;

const CHECK_IN_RETRY_DELAY_MS = 60 * 1000;

const CHECK_IN_TIMER_RETRY_LIMIT = 10;

const NO_MEMBERSHIP_SHOWN_STORAGE_KEY = 'check_in_no_membership_shown';

const CHECK_IN_REWARD_TOAST_DURATION_MS = 4000;

export default function AppBeaconCheckIn() {
    const {user: me, isAuthenticated} = useAuth();
    const centerId = isAuthenticated && me.center ? me.center.id : null;
    const centerBeacon = centerId !== null ? getCenterBeacon(me.center) : null;
    const {isLocationAgreed, agreeMutation} = useLocationAgreement();
    // 위치기반서비스 이용약관에 동의하기 전에는 권한을 묻지도, 감지하거나 보내지도 않는다
    const isEnabled = centerBeacon !== null && isLocationAgreed;
    const beaconUuid = isEnabled ? centerBeacon.uuid : null;
    const beaconMajor = isEnabled ? centerBeacon.major : null;

    const isAppActive = useIsAppActive();
    const isWaitingCheckIn = useSyncExternalStore(subscribeWorkoutCheckIn, isWaitingWorkoutCheckIn, () => false);
    const isBeaconAuthorized = useSyncExternalStore(subscribeBeaconAuthorization, hasBeaconAuthorization, () => false);

    const getCheckInKey = () => `${me.id}:${centerId}:${formatDate(new Date())}`;
    const [sentCheckInKey, setSentCheckInKey] = useState(null);
    const isCheckInSentToday = isEnabled && sentCheckInKey === getCheckInKey();

    const platform = useAppPlatform();
    const isApp = platform === 'ios' || platform === 'android';
    const isUserSynced = useSelector(state => state.app.centerSyncedGuards.api === true);
    const {data: checkInStatus} = useQuery({
        queryKey: [...todayWorkoutQueryKey, 'check-in', centerId],
        queryFn: () => workoutsApi.today({}, BACKGROUND_REQUEST_HANDLING_401_CONFIG).then(response => response.data.data),
        enabled: isEnabled && isApp && isUserSynced,
        staleTime: 0,
        placeholderData: undefined,
        refetchInterval: (query) => (query.state.status === 'error' && isNetworkOrServerError(query.state.error) ? CHECK_IN_RETRY_DELAY_MS : false),
    });
    const isCheckedInToday = checkInStatus !== undefined && checkInStatus.is_checked_in === 1;
    const isScanningDuringWorkout = isEnabled && !isCheckInSentToday && !isCheckedInToday && checkInStatus !== undefined && checkInStatus.status === WorkoutStatus.IN_PROGRESS;
    const isScanning = isEnabled && isAppActive && !isCheckedInToday && (isWaitingCheckIn || isScanningDuringWorkout);
    const isScanningDuringWorkoutRef = useRef(isScanningDuringWorkout);
    isScanningDuringWorkoutRef.current = isScanningDuringWorkout;

    const checkInAttemptRef = useRef(null);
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
        if (isSameDayAttempt && (!lastAttempt.canRetry || isDuringWorkout)) return;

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
                if (timerRetryCount < CHECK_IN_TIMER_RETRY_LIMIT) {
                    retryTimerRef.current = setTimeout(() => sendCheckInRef.current({detectedBeacon, retryKey: checkInKey}), CHECK_IN_RETRY_DELAY_MS);
                }
            },
        });
    };

    const sendCheckInRef = useRef(sendCheckIn);
    sendCheckInRef.current = sendCheckIn;

    useEffect(() => {
        if (!isEnabled || !isAppActive) return;

        let isStopped = false;
        loadBeaconPlugin()
            .then(loadedPlugin => (loadedPlugin === null || isStopped ? null : requestBeaconAuthorization(loadedPlugin.plugin)))
            .catch(error => console.error('비콘 감지 권한을 묻지 못했습니다.', error));

        return () => {
            isStopped = true;
        };
    }, [isEnabled, isAppActive]);

    useEffect(() => {
        if (!isScanning) return;

        const region = beaconMajor === null
            ? {identifier: beaconRegionIdentifier, uuid: beaconUuid}
            : {identifier: beaconRegionIdentifier, uuid: beaconUuid, major: beaconMajor};
        let rssiSamples = [];
        let plugin = null;
        let listenerHandle = null;
        let isStopped = false;
        let isRanging = false;
        let bluetoothTimer = null;

        const stopRanging = () => plugin.stopRangingBeaconsInRegion(region).catch(error => console.error('비콘 감지를 멈추지 못했습니다.', error));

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
            if (isStopped) return;
            const nearestBeacon = getNearestBeacon(beacons);
            if (nearestBeacon === null) return;

            rssiSamples = addRssiSample(rssiSamples, nearestBeacon.rssi, Date.now());
            if (!isCheckInRssi(rssiSamples)) return;

            const detectedBeacon = {minor: nearestBeacon.minor, rssi: nearestBeacon.rssi};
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

            const isAuthorized = await checkBeaconAuthorization(plugin);
            if (!isAuthorized || isStopped) return;

            listenerHandle = await plugin.addListener('didRangeBeacons', handleRange);

            if (isStopped) {
                listenerHandle.remove();
                return;
            }

            const {Capacitor} = await import("@capacitor/core");
            const bluetooth = Capacitor.getPlatform() === 'android' ? await plugin.isBluetoothEnabled() : null;

            await plugin.startRangingBeaconsInRegion(region);
            isRanging = true;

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
                title="비콘으로 출석을 확인할까요?"
                description="운동을 시작한 뒤 앱 화면이 켜져 있을 때만 헬스장 비콘을 감지해 방문 지점과 시간을 기록해요. 동의하지 않아도 운동 기록은 남길 수 있어요."
            />
            <Toast toast={rewardToast} isMultiline className="z-[60] bottom-[calc(150.571px+env(safe-area-inset-bottom))]"/>
        </>
    );
}
