import {TAB_TRANSITION_ENABLED} from "@/lib/util/constants";

const NewScreenWaitMs = 1000;

let pendingTransition = null;

export const canStartTabTransition = () => TAB_TRANSITION_ENABLED
    && typeof document.startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finishTabTransition = () => {
    if (pendingTransition === null) return;

    window.clearTimeout(pendingTransition.timer);
    pendingTransition.resolve();
    pendingTransition = null;
};

export const startTabTransition = (navigate) => {
    const transition = document.startViewTransition(() => new Promise(resolve => {
        finishTabTransition();
        const timer = window.setTimeout(() => {
            finishTabTransition();
            transition.skipTransition();
        }, NewScreenWaitMs);
        pendingTransition = {resolve, timer};
        navigate();
    }));

    transition.ready.catch(() => {});
};
