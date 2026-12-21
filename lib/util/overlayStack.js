import {setBackGestureEnabled} from "@/lib/util/backGesture";

const overlayCloses = [];

const leaveConfirms = [];

let isBackGestureEnabled = true;
let isBackGestureSyncQueued = false;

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

if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;

        isBackGestureEnabled = true;
        queueBackGestureSync();
    });
}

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

export const hasOpenOverlay = () => overlayCloses.length > 0;

export const closeTopOverlay = () => {
    const topEntry = overlayCloses.at(-1);
    if (topEntry === undefined) return false;

    topEntry.close();
    return true;
};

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

export const confirmLeave = () => {
    const topEntry = leaveConfirms.at(-1);
    return topEntry === undefined ? Promise.resolve(true) : topEntry.confirm();
};
