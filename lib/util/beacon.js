import {loadNativePlugin} from "@/lib/util/nativePlugin";

// 센터 비콘(iBeacon) 감지 플러그인(@capgo/capacitor-ibeacon)을 {plugin} 에 담아준다. 앱이 아니거나 앱 빌드에 플러그인이 없으면 null (lib/util/nativePlugin)
// 회원앱 비콘 체크인(AppBeaconCheckIn)이 쓴다. 안드로이드는 AltBeacon, iOS 는 Core Location 으로 감지한다
export const loadBeaconPlugin = () => loadNativePlugin('CapacitorIbeacon', () => import("@capgo/capacitor-ibeacon"));

// 비콘 감지에 쓸 수 있는 위치 권한 상태 (requestWhenInUseAuthorization, getAuthorizationStatus 의 status)
const BEACON_AUTHORIZED_STATUSES = ['authorized_when_in_use', 'authorized_always'];

// 권한 상태가 비콘 감지에 쓸 수 있는 허용인지
export const isAuthorizedBeaconStatus = (status) => BEACON_AUTHORIZED_STATUSES.includes(status);

// 지금 비콘 감지 권한이 있는지. 권한 창을 띄우지 않고 상태만 본다. plugin: loadBeaconPlugin 이 준 plugin
export const checkBeaconAuthorization = async (plugin) => {
    const {status} = await plugin.getAuthorizationStatus();
    return isAuthorizedBeaconStatus(status);
};

// 아이폰에서 위치 권한을 아직 정하지 않은 상태. 권한을 물으면 아이폰 플러그인은 권한 창을 띄운 순간의 이 상태를 바로 돌려준다
export const BEACON_NOT_DETERMINED_STATUS = 'not_determined';

// 마지막으로 물어서 받은 비콘 감지 권한 상태 (requestBeaconAuthorization). 아직 묻지 않았으면 null
let beaconAuthorizationStatus = null;
// 받은 권한 상태가 바뀌면 부를 함수들 (AppBeaconCheckIn 이 권한을 받으면 비콘 잡기를 다시 시작한다)
const beaconAuthorizationListeners = new Set();

/*
 * 비콘 감지 권한(위치, 안드로이드 12 이상은 근처 기기 권한도)을 묻고 받은 상태를 남긴다. plugin: loadBeaconPlugin 이 준 plugin
 * 앱이 앞에 올 때(AppBeaconCheckIn)와 체크인 화면의 '체크인이 안 되시나요?'(BeaconCheckInHelp)가 묻는다
 * 이미 허용했거나 기기가 더 묻지 않는 권한(아이폰은 한 번, 안드로이드 11 이상은 두 번 거절)은 권한 창 없이 지금 상태를 돌려준다
 *   안드로이드 플러그인은 권한 창에 답한 뒤의 상태를, 아이폰 플러그인은 권한 창을 띄운 순간의 상태(BEACON_NOT_DETERMINED_STATUS)를 돌려준다
 *   안드로이드는 권한 창이 떠도 앱이 앞에 있는 것으로 친다 (appStateChange 의 isActive 가 false 로 오지 않는다). 그래서 권한 창에서 허용하면 이 상태가 바뀌어 AppBeaconCheckIn 이 잡기를 다시 시작한다
 */
export const requestBeaconAuthorization = async (plugin) => {
    const {status} = await plugin.requestWhenInUseAuthorization();
    if (status !== beaconAuthorizationStatus) {
        beaconAuthorizationStatus = status;
        beaconAuthorizationListeners.forEach(listener => listener());
    }
    return status;
};

// 마지막으로 받은 비콘 감지 권한이 허용인지. subscribeBeaconAuthorization 과 같이 useSyncExternalStore 로 읽는다
export const hasBeaconAuthorization = () => isAuthorizedBeaconStatus(beaconAuthorizationStatus);

// 받은 권한 상태가 바뀌면 listener 를 부른다. 듣기를 그만두는 함수를 돌려준다
export const subscribeBeaconAuthorization = (listener) => {
    beaconAuthorizationListeners.add(listener);
    return () => beaconAuthorizationListeners.delete(listener);
};

/*
 * 지금 센터의 체크인 비콘 {uuid, major}. 비콘 체크인이 감지하고 서버에 보내는 값이다 (정해야할것 04-G, 사용자 지시 11-30)
 * UUID 는 대표(대표 웹 설정 체크인 비콘 카드)나 관리자가 센터마다 넣은 비콘 UUID 다. 비콘 번호(major)는 같은 UUID 를 쓰는 센터끼리 나누는 값이라 관리자는 비울 수 있다(그 UUID 비콘 모두)
 * 대표 웹은 이 값으로 비콘이 있는 센터를 가려 체크인 QR 카드를 그리지 않고, 시작 가이드의 체크인 비콘 등록을 마친 것으로 본다
 * 비콘 UUID 가 없는 센터는 비콘으로 체크인하지 않아 null 이다. 그 센터만 QR 로 체크인한다 (사용자 지시 12-11)
 */
export const getCenterBeacon = (center) => {
    // 비콘 UUID 를 받기 전에 저장된 예전 내 정보에는 beacon_uuid 칸이 없다. 그때는 비콘이 없는 센터로 보고, 내 정보를 다시 받으면 감지한다
    const centerBeaconUuid = center.beacon_uuid ?? null;

    if (centerBeaconUuid === null) return null;
    return {uuid: centerBeaconUuid, major: center.beacon_major};
};

/*
 * 비콘 체크인하는 신호 세기 기준 (dBm, 사용자 지시 12-15). 최근 BEACON_RSSI_MAX_AGE_MS 안의 BEACON_RSSI_AVERAGE_COUNT 번 평균이 이 값 이상이면 입장한다 (isCheckInRssi)
 *   E2 비콘을 사용자 휴대폰의 BeaconSET+ 앱으로 잰 값: 붙임 -33 ~ -37, 0.5m -50, 1m -60, 2m -60, 5m -70 (12-09)
 *   비콘에서 약 5m 안에 오면 입장하게 -70 으로 정했다 (사용자 지시 12-15. 12-09 부터는 2 ~ 3m 안에서만 입장하게 -65 였다). 휴대폰 기종마다 몇 dB 씩 다르고, 비콘 위치에 따라 센터 밖 복도나 다른 층에서도 입장할 수 있다
 *   기준을 바꾸면 화면에 안내하는 거리(BEACON_CHECK_IN_DISTANCE)도 같이 고친다
 *   플러그인이 주는 추정 거리(accuracy)는 쓰지 않는다. 비콘이 광고하는 1m 기준값(-59)으로 계산해 2m(-60)도 약 1m 로 나오고, 안드로이드는 20초 이동평균이라 멀어져도 한동안 가까운 값이 남았다
 */
export const BEACON_CHECK_IN_MIN_RSSI = -70;

// 신호 세기 기준(BEACON_CHECK_IN_MIN_RSSI)으로 체크인되는 거리. 회원앱 체크인이 안 될 때 모달(BeaconCheckInHelp)과 대표 웹 안내(BEACON_CHECK_IN_OWNER_NOTICE)가 쓴다
export const BEACON_CHECK_IN_DISTANCE = '약 5m';

// 대표 웹 체크인 비콘 카드 설명(SettingsCheckInBeaconCard)과 시작 가이드 코치마크(ownerStartGuide)에 같이 쓰는 비콘 체크인 안내
export const BEACON_CHECK_IN_OWNER_NOTICE = `회원이 앱에서 운동을 시작한 뒤 앱 화면을 켠 채 비콘에서 ${BEACON_CHECK_IN_DISTANCE} 안으로 오면 체크인돼요.`;

// 신호 세기를 평균낼 최근 횟수. 한 번 튀는 값으로 입장되지 않게 이만큼 모인 뒤에 판정한다 (안드로이드는 약 1.1초마다 한 번)
export const BEACON_RSSI_AVERAGE_COUNT = 3;

/*
 * 평균에 넣는 신호 세기의 최대 나이 (ms). 이보다 오래 전에 받은 값은 버린다
 * 비콘이 한동안 잡히지 않으면 앞서 가까이서 받은 값이 남아, 그 뒤 멀리서 한 번 약하게 잡힌 신호(-85)가 예전 값(-55, -55)과 평균나 입장하지 않게 한다
 * 3번(안드로이드는 약 3.3초)이 모이는 동안 한두 회차를 놓쳐도 평균낼 수 있게 넉넉히 둔다
 */
export const BEACON_RSSI_MAX_AGE_MS = 10 * 1000;

// 최근 신호 세기 [{rssi, receivedAt}] 에 이번 회차 값(dBm, 가장 센 센터 비콘 값)을 더한 새 목록. BEACON_RSSI_MAX_AGE_MS 보다 오래된 값은 빼고 최근 BEACON_RSSI_AVERAGE_COUNT 개만 남긴다
export const addRssiSample = (rssiSamples, rssi, receivedAt) => [...rssiSamples, {rssi, receivedAt}]
    .filter(sample => receivedAt - sample.receivedAt <= BEACON_RSSI_MAX_AGE_MS)
    .slice(-BEACON_RSSI_AVERAGE_COUNT);

// 최근 신호 세기(addRssiSample 이 만든 목록)의 평균이 체크인 기준 이상인지. BEACON_RSSI_AVERAGE_COUNT 번이 모이기 전에는 false
export const isCheckInRssi = (rssiSamples) => rssiSamples.length === BEACON_RSSI_AVERAGE_COUNT
    && rssiSamples.reduce((sum, sample) => sum + sample.rssi, 0) / rssiSamples.length >= BEACON_CHECK_IN_MIN_RSSI;

/*
 * [운동 시작] 체크인 (고객 요청, 사용자 결정 12-15). 홈 [운동 시작]이나 루틴 시작이 성공하면 이 시간 동안 센터 비콘을 감지해(AppBeaconCheckIn)
 * 신호 세기가 기준(BEACON_CHECK_IN_MIN_RSSI) 이상이면 입장을 보낸다. 그 뒤에도 운동이 진행 중이면 AppBeaconCheckIn 이 그날 입장을 보낼 때까지 계속 감지한다 (사용자 지시 12-15)
 *   이 시간은 오늘 운동을 다시 받기 전에도 바로 감지하게 하고, 입장이 실패해 다시 보낼 회원이 [운동 시작] 으로 바로 다시 보내게 한다
 *   앱을 켜두기만 해서는 입장하지 않는다 (사용자 결정 12-15)
 *   잡기를 켠 뒤 신호 세기를 BEACON_RSSI_AVERAGE_COUNT 번(안드로이드는 약 3.3초) 받을 때까지와 꺼둔 블루투스를 켜는 동안을 기다린다
 */
export const WORKOUT_CHECK_IN_WAIT_MS = 15 * 1000;

// 운동 시작 체크인을 기다리는 마지막 시각 (ms). 기다리는 것이 없으면 null
let workoutCheckInDeadline = null;
// 기다리는 시간이 지나면 비우는 타이머
let workoutCheckInTimer = null;
// 기다리는지가 바뀌면 부를 함수들 (AppBeaconCheckIn 이 기다리는 동안과 운동 중에만 비콘을 잡는다)
const workoutCheckInListeners = new Set();
// 기다리는 시간 안에 센터 비콘이 기준 이상으로 잡히지 않았을 때 부를 함수들
const workoutCheckInMissedListeners = new Set();

/*
 * 기다리는 마지막 시각을 페이지를 새로 받아도 남게 같이 적어두는 sessionStorage 키
 * 배포한 뒤 앱을 껐다 켜지 않은 회원이 처음 화면을 옮기면 Next.js 가 페이지 전체를 새로 받아 메모리 값이 사라진다 (fetch-server-response 의 doMpaNavigation)
 * 루틴 시작은 바로 루틴 진행 화면으로 옮겨서 기다리는 동안 새로 받을 수 있다. 새로 받은 페이지가 남은 시간 동안 이어서 기다린다
 */
const WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY = 'workout_check_in_deadline';

const setWorkoutCheckInDeadline = (deadline) => {
    clearTimeout(workoutCheckInTimer);
    workoutCheckInDeadline = deadline;
    if (deadline === null) {
        sessionStorage.removeItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY);
    } else {
        sessionStorage.setItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY, String(deadline));
        workoutCheckInTimer = setTimeout(() => {
            setWorkoutCheckInDeadline(null);
            workoutCheckInMissedListeners.forEach(listener => listener());
        }, deadline - Date.now());
    }
    workoutCheckInListeners.forEach(listener => listener());
};

// 페이지를 새로 받기 전에 시작한 기다림이 남아있으면 남은 시간 동안 이어서 기다린다. 시간이 지났으면 지운다 (서버 렌더링에서는 하지 않는다)
if (typeof window !== 'undefined') {
    const storedDeadline = Number(sessionStorage.getItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY));
    if (storedDeadline > Date.now()) setWorkoutCheckInDeadline(storedDeadline);
    else sessionStorage.removeItem(WORKOUT_CHECK_IN_DEADLINE_STORAGE_KEY);
}

// 운동을 시작했다고 남긴다. 지금부터 WORKOUT_CHECK_IN_WAIT_MS 동안 센터 비콘이 기준 이상으로 잡히면 입장한다
export const requestWorkoutCheckIn = () => setWorkoutCheckInDeadline(Date.now() + WORKOUT_CHECK_IN_WAIT_MS);

// 기다리는 운동 시작 체크인이 있으면 꺼내고 true 다. 없거나 시간이 지났으면 false 다 (어느 쪽이든 비운다)
//   앱을 내린 동안 타이머가 늦게 돌 수 있어 시각을 다시 본다
export const takeWorkoutCheckInRequest = () => {
    const isRequested = workoutCheckInDeadline !== null && Date.now() <= workoutCheckInDeadline;
    if (workoutCheckInDeadline !== null) setWorkoutCheckInDeadline(null);
    return isRequested;
};

// 운동 시작 체크인을 기다리는 중인지. subscribeWorkoutCheckIn 과 같이 useSyncExternalStore 로 읽는다
export const isWaitingWorkoutCheckIn = () => workoutCheckInDeadline !== null;

// 기다리는지가 바뀌면 listener 를 부른다. 듣기를 그만두는 함수를 돌려준다
export const subscribeWorkoutCheckIn = (listener) => {
    workoutCheckInListeners.add(listener);
    return () => workoutCheckInListeners.delete(listener);
};

// 한 회차에 받은 센터 비콘 중 신호가 가장 센 비콘. 신호 세기를 받지 못한 비콘(rssi 0 이상)은 빼고, 받은 비콘이 없으면 null
//   이 비콘의 신호 세기로 체크인 기준을 보고(isCheckInRssi), 입장에 이 비콘의 minor 와 신호 세기를 같이 남긴다 (사용자 지시 12-15)
export const getNearestBeacon = (beacons) => beacons
    .filter(beacon => beacon.rssi < 0)
    .reduce((nearestBeacon, beacon) => (nearestBeacon === null || beacon.rssi > nearestBeacon.rssi ? beacon : nearestBeacon), null);

// 운동 시작 체크인을 기다리다 시간이 지나면 listener 를 부른다. 듣기를 그만두는 함수를 돌려준다
export const subscribeWorkoutCheckInMissed = (listener) => {
    workoutCheckInMissedListeners.add(listener);
    return () => workoutCheckInMissedListeners.delete(listener);
};
