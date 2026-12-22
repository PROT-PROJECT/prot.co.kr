import {setBackGestureEnabled} from "@/lib/util/backGesture";

// 지금 열려있는 겹쳐 띄운 화면(바텀시트, 가운데 모달, 펼친 메뉴)의 닫기 함수 목록. 나중에 연 것이 뒤에 온다
// 안드로이드 기기 뒤로가기(AppBackButton)가 맨 위의 것만 닫는 데 쓴다. 올리는 쪽은 useOverlayLock, useDismissOnOutside 다
// 목록이 차 있는 동안은 아이폰 앱의 밀어서 뒤로가기를 끈다 (lib/util/backGesture). 밀어서 뒤로가기는 열린 화면을 닫지 않고 이전 화면으로 넘어가기 때문이다
const overlayCloses = [];

// 떠나기 전에 나갈지 물을 화면의 확인 함수 목록 (저장하지 않은 수정이 있는 트레이너앱 프로필 편집). 나중에 올린 것이 뒤에 온다. 올리는 쪽은 useLeaveConfirm 이다
// 뒤로가기 버튼(BackButton), 안드로이드 기기 뒤로가기(AppBackButton), 푸시 열기(AppPushNotifications)가 화면을 옮기기 전에 confirmLeave 로 묻는다
// 이 목록이 차 있는 동안도 아이폰 밀어서 뒤로가기를 끈다. 물을 틈 없이 이전 화면으로 넘어가기 때문이다
const leaveConfirms = [];

// 아이폰 밀어서 뒤로가기에 마지막으로 알린 켜짐 여부. iOS 앱은 켠 채로 화면을 열고, 새 문서를 받을 때마다 다시 켠다 (SceneDelegate.swift 의 BackGesturePlugin)
let isBackGestureEnabled = true;
let isBackGestureSyncQueued = false;

// 두 목록이 모두 비었는지가 바뀌었으면 밀어서 뒤로가기를 끄거나 켠다
// 같은 순간에 내렸다 다시 올리는 것(useDismissOnOutside 가 다시 그려질 때, 시트를 닫고 바로 모달을 열 때)은 모아서 끝난 상태만 알린다
const queueBackGestureSync = () => {
    if (isBackGestureSyncQueued) return;
    isBackGestureSyncQueued = true;

    queueMicrotask(() => {
        isBackGestureSyncQueued = false;
        const shouldEnable = overlayCloses.length === 0 && leaveConfirms.length === 0;
        if (shouldEnable === isBackGestureEnabled) return;

        isBackGestureEnabled = shouldEnable;
        setBackGestureEnabled(shouldEnable);
    });
};

// 뒤로가기 캐시(bfcache)로 돌아온 화면은 열려있던 시트와 위 값이 떠날 때 그대로다. iOS 앱은 새로 불러올 때마다 밀어서 뒤로가기를 켜서 둘이 어긋날 수 있어, 켜진 것으로 보고 목록대로 다시 알린다
if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;

        isBackGestureEnabled = true;
        queueBackGestureSync();
    });
}

// 열린 화면의 닫기 함수를 올리고, 내리는 함수를 돌려준다
export const pushOverlayClose = (close) => {
    const entry = {close};
    overlayCloses.push(entry);
    queueBackGestureSync();

    return () => {
        const index = overlayCloses.indexOf(entry);
        if (index !== -1) overlayCloses.splice(index, 1);
        queueBackGestureSync();
    };
};

// 열려있는 겹쳐 띄운 화면이 있는지. 대표 웹 시작 가이드가 다른 창이 열려 있을 때 코치마크를 저절로 띄우지 않는 데 쓴다 (DashboardStartGuideCard)
export const hasOpenOverlay = () => overlayCloses.length > 0;

// 맨 위 화면의 닫기 함수를 부른다. 열린 화면이 있었으면 true 다
// 닫기 함수를 넘기지 않은 화면은 아무것도 하지 않고 true 를 돌려줘 뒤로가기를 막는다. 버튼으로만 끝나는 화면(완료 모달, 네트워크 오류 화면)은 그 버튼과 같은 동작을 닫기 함수로 넘긴다
export const closeTopOverlay = () => {
    const topEntry = overlayCloses.at(-1);
    if (topEntry === undefined) return false;

    topEntry.close();
    return true;
};

// 떠나기 전에 물을 확인 함수를 올리고, 내리는 함수를 돌려준다. confirm 은 떠나도 되면 true 로 끝나는 Promise 를 돌려준다
export const pushLeaveConfirm = (confirm) => {
    const entry = {confirm};
    leaveConfirms.push(entry);
    queueBackGestureSync();

    return () => {
        const index = leaveConfirms.indexOf(entry);
        if (index !== -1) leaveConfirms.splice(index, 1);
        queueBackGestureSync();
    };
};

// 지금 화면을 떠나도 되는지 맨 위 화면에 묻는다. 물을 화면이 없으면 바로 true 로 끝난다
export const confirmLeave = () => {
    const topEntry = leaveConfirms.at(-1);
    return topEntry === undefined ? Promise.resolve(true) : topEntry.confirm();
};
