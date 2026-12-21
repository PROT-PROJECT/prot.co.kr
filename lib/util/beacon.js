import {loadNativePlugin} from "@/lib/util/nativePlugin";

export const loadBeaconPlugin = () => loadNativePlugin('CapacitorIbeacon', () => import("@capgo/capacitor-ibeacon"));

const BEACON_AUTHORIZED_STATUSES = ['authorized_when_in_use', 'authorized_always'];

export const isAuthorizedBeaconStatus = (status) => BEACON_AUTHORIZED_STATUSES.includes(status);

export const checkBeaconAuthorization = async (plugin) => {
    const {status} = await plugin.getAuthorizationStatus();
    return isAuthorizedBeaconStatus(status);
};

export const BEACON_NOT_DETERMINED_STATUS = 'not_determined';

let beaconAuthorizationStatus = null;
const beaconAuthorizationListeners = new Set();

export const requestBeaconAuthorization = async (plugin) => {
    const {status} = await plugin.requestWhenInUseAuthorization();
    if (status !== beaconAuthorizationStatus) {
        beaconAuthorizationStatus = status;
        beaconAuthorizationListeners.forEach(listener => listener());
    }
    return status;
};

export const hasBeaconAuthorization = () => isAuthorizedBeaconStatus(beaconAuthorizationStatus);

export const subscribeBeaconAuthorization = (listener) => {
    beaconAuthorizationListeners.add(listener);
    return () => beaconAuthorizationListeners.delete(listener);
};

export const getCenterBeacon = (center) => {
    const centerBeaconUuid = center.beacon_uuid ?? null;

    if (centerBeaconUuid === null) return null;
    return {uuid: centerBeaconUuid, major: center.beacon_major};
};

export const BEACON_CHECK_IN_MIN_RSSI = -70;

export const BEACON_CHECK_IN_DISTANCE = '약 5m';

export const BEACON_CHECK_IN_OWNER_NOTICE = `회원이 앱에서 운동을 시작한 뒤 앱 화면을 켠 채 비콘에서 ${BEACON_CHECK_IN_DISTANCE} 안으로 오면 체크인돼요.`;

export const BEACON_RSSI_AVERAGE_COUNT = 3;

export const BEACON_RSSI_MAX_AGE_MS = 10 * 1000;

export const addRssiSample = (rssiSamples, rssi, receivedAt) => [...rssiSamples, {rssi, receivedAt}]
    .filter(sample => receivedAt - sample.receivedAt <= BEACON_RSSI_MAX_AGE_MS)
    .slice(-BEACON_RSSI_AVERAGE_COUNT);

export const isCheckInRssi = (rssiSamples) => rssiSamples.length === BEACON_RSSI_AVERAGE_COUNT
    && rssiSamples.reduce((sum, sample) => sum + sample.rssi, 0) / rssiSamples.length >= BEACON_CHECK_IN_MIN_RSSI;

export const WORKOUT_CHECK_IN_WAIT_MS = 15 * 1000;

let workoutCheckInDeadline = null;
let workoutCheckInTimer = null;
const workoutCheckInListeners = new Set();

const WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY = 'workout_check_in_deadline';

const setWorkoutCheckInDeadline = (deadline) => {
    clearTimeout(workoutCheckInTimer);
    workoutCheckInDeadline = deadline;
    if (deadline === null) {
        sessionStorage.removeItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY);
    } else {
        sessionStorage.setItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY, String(deadline));
        workoutCheckInTimer = setTimeout(() => setWorkoutCheckInDeadline(null), deadline - Date.now());
    }
    workoutCheckInListeners.forEach(listener => listener());
};

if (typeof window !== 'undefined') {
    const storedDeadline = Number(sessionStorage.getItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY));
    if (storedDeadline > Date.now()) setWorkoutCheckInDeadline(storedDeadline);
    else sessionStorage.removeItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY);
}

export const requestWorkoutCheckIn = () => setWorkoutCheckInDeadline(Date.now() + WORKOUT_CHECK_IN_WAIT_MS);

export const takeWorkoutCheckInRequest = () => {
    const isRequested = workoutCheckInDeadline !== null && Date.now() <= workoutCheckInDeadline;
    if (workoutCheckInDeadline !== null) setWorkoutCheckInDeadline(null);
    return isRequested;
};

export const isWaitingWorkoutCheckIn = () => workoutCheckInDeadline !== null;

export const subscribeWorkoutCheckIn = (listener) => {
    workoutCheckInListeners.add(listener);
    return () => workoutCheckInListeners.delete(listener);
};

export const getNearestBeacon = (beacons) => beacons
    .filter(beacon => beacon.rssi < 0)
    .reduce((nearestBeacon, beacon) => (nearestBeacon === null || beacon.rssi > nearestBeacon.rssi ? beacon : nearestBeacon), null);
