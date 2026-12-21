import {useEffect, useRef} from "react";

const DRAG_DECIDE_DISTANCE = 6;

const CLICK_BLOCK_DISTANCE = 12;

const CLOSE_DISTANCE_RATIO = 0.25;

const CLOSE_VELOCITY = 0.4;

const VELOCITY_HOLD_TIME = 100;

const MOUSE_INPUT_SELECTOR = 'input, textarea, select';

const hasScrolledContent = (target, panel) => {
    for (let element = target; element !== null; element = element.parentElement) {
        if (element.scrollTop > 0) return true;
        if (element === panel) return false;
    }
    return false;
};

const isOnScrollbar = (event) => {
    const {target} = event;
    const isOnVerticalScrollbar = target.scrollHeight > target.clientHeight && event.offsetX >= target.clientWidth;
    const isOnHorizontalScrollbar = target.scrollWidth > target.clientWidth && event.offsetY >= target.clientHeight;

    return isOnVerticalScrollbar || isOnHorizontalScrollbar;
};

const findTouch = (touchList, identifier) => Array.from(touchList).find(touch => touch.identifier === identifier);

export default function useSwipeToClose(isOpen, onClose, panelRef, dimRef) {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;

        const panel = panelRef.current;
        const dim = dimRef.current;
        let gesture = null;
        let touchTarget = null;

        const followDrag = (distance) => {
            panel.style.transition = 'none';
            panel.style.translate = `0 ${distance}px`;
            dim.style.transition = 'none';
            dim.style.opacity = String(Math.max(1 - distance / gesture.panelHeight, 0));
        };

        const clearDragPosition = () => {
            panel.style.transition = '';
            panel.style.translate = '';
            dim.style.transition = '';
            dim.style.opacity = '';
            panel.style.userSelect = '';
        };

        const startGesture = (kind, id, x, y, time, target, isIgnored) => {
            gesture = {kind, id, target, startX: x, startY: y, lastY: y, lastTime: time, velocity: 0, panelHeight: 0, isDragging: false, isIgnored};
        };

        const moveGesture = (x, y, time) => {
            const distanceX = x - gesture.startX;
            const distanceY = y - gesture.startY;

            if (!gesture.isDragging) {
                if (Math.max(Math.abs(distanceX), Math.abs(distanceY)) < DRAG_DECIDE_DISTANCE) return false;

                if (distanceY <= Math.abs(distanceX) || hasScrolledContent(gesture.target, panel)) {
                    gesture.isIgnored = true;
                    return false;
                }
                gesture.isDragging = true;
                gesture.panelHeight = panel.offsetHeight;
            }

            gesture.velocity = (y - gesture.lastY) / Math.max(time - gesture.lastTime, 1);
            gesture.lastY = y;
            gesture.lastTime = time;
            followDrag(Math.max(distanceY, 0));
            return true;
        };

        const endGesture = (time, isCanceled) => {
            const {isDragging, startY, lastY, lastTime, velocity, panelHeight} = gesture;
            gesture = null;
            if (!isDragging) return null;

            const distance = lastY - startY;
            const releaseVelocity = time - lastTime > VELOCITY_HOLD_TIME ? 0 : velocity;
            const isClosing = !isCanceled && distance > 0 && (distance > panelHeight * CLOSE_DISTANCE_RATIO || releaseVelocity > CLOSE_VELOCITY);

            clearDragPosition();
            if (isClosing) onCloseRef.current();
            return distance;
        };

        const moveTouch = (event) => {
            if (gesture === null || gesture.kind !== 'touch' || gesture.isIgnored) return;

            const touch = findTouch(event.touches, gesture.id);
            if (touch === undefined) return;

            if (moveGesture(touch.clientX, touch.clientY, event.timeStamp) && event.cancelable) event.preventDefault();
        };

        const endTouch = (event) => {
            if (gesture === null || gesture.kind !== 'touch' || findTouch(event.changedTouches, gesture.id) === undefined) return;

            stopTouchTracking();
            const distance = endGesture(event.timeStamp, event.type === 'touchcancel');
            if (distance !== null && distance >= CLICK_BLOCK_DISTANCE && event.cancelable) event.preventDefault();
        };

        const moveRemovedTargetTouch = (event) => {
            if (!panel.contains(touchTarget)) moveTouch(event);
        };
        const endRemovedTargetTouch = (event) => {
            if (!panel.contains(touchTarget)) endTouch(event);
        };

        const stopTouchTracking = () => {
            if (touchTarget === null) return;

            touchTarget.removeEventListener('touchmove', moveRemovedTargetTouch);
            touchTarget.removeEventListener('touchend', endRemovedTargetTouch);
            touchTarget.removeEventListener('touchcancel', endRemovedTargetTouch);
            touchTarget = null;
        };

        const startTouch = (event) => {
            if (event.touches.length === 1 && gesture !== null && gesture.kind === 'touch') {
                stopTouchTracking();
                gesture = null;
                clearDragPosition();
            }
            if (gesture !== null) return;

            const touch = event.changedTouches[0];
            const isIgnored = event.touches.length > 1 || event.target.closest('input[type="range"]') !== null;
            startGesture('touch', touch.identifier, touch.clientX, touch.clientY, event.timeStamp, event.target, isIgnored);
            touchTarget = event.target;
            touchTarget.addEventListener('touchmove', moveRemovedTargetTouch, {passive: false});
            touchTarget.addEventListener('touchend', endRemovedTargetTouch);
            touchTarget.addEventListener('touchcancel', endRemovedTargetTouch);
        };

        const blockNextClick = () => {
            const preventClick = (event) => {
                event.preventDefault();
                event.stopPropagation();
            };
            window.addEventListener('click', preventClick, {capture: true, once: true});
            setTimeout(() => window.removeEventListener('click', preventClick, {capture: true}), 0);
        };

        const stopPointerTracking = () => {
            window.removeEventListener('pointermove', movePointer);
            window.removeEventListener('pointerup', endPointer);
            window.removeEventListener('pointercancel', endPointer);
        };

        const endPointer = (event) => {
            if (gesture === null || gesture.kind !== 'mouse' || event.pointerId !== gesture.id) return;

            stopPointerTracking();
            if (endGesture(event.timeStamp, event.type === 'pointercancel') !== null) blockNextClick();
        };

        const movePointer = (event) => {
            if (gesture === null || gesture.kind !== 'mouse' || event.pointerId !== gesture.id) return;

            if ((event.buttons & 1) === 0) {
                stopPointerTracking();
                endGesture(event.timeStamp, true);
                return;
            }
            if (gesture.isIgnored) return;

            const wasDragging = gesture.isDragging;
            if (moveGesture(event.clientX, event.clientY, event.timeStamp) && !wasDragging) {
                window.getSelection()?.removeAllRanges();
                panel.style.userSelect = 'none';
            }
        };

        const startPointer = (event) => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return;

            if (gesture !== null && gesture.kind === 'mouse') {
                stopPointerTracking();
                gesture = null;
                clearDragPosition();
            }
            if (gesture !== null) return;

            const isIgnored = event.target.closest(MOUSE_INPUT_SELECTOR) !== null || isOnScrollbar(event);
            startGesture('mouse', event.pointerId, event.clientX, event.clientY, event.timeStamp, event.target, isIgnored);
            window.addEventListener('pointermove', movePointer);
            window.addEventListener('pointerup', endPointer);
            window.addEventListener('pointercancel', endPointer);
        };

        const preventNativeDrag = (event) => {
            if (gesture !== null && gesture.kind === 'mouse') event.preventDefault();
        };

        panel.addEventListener('touchstart', startTouch, {passive: true});
        panel.addEventListener('touchmove', moveTouch, {passive: false});
        panel.addEventListener('touchend', endTouch);
        panel.addEventListener('touchcancel', endTouch);
        panel.addEventListener('pointerdown', startPointer);
        panel.addEventListener('dragstart', preventNativeDrag);

        return () => {
            panel.removeEventListener('touchstart', startTouch);
            panel.removeEventListener('touchmove', moveTouch);
            panel.removeEventListener('touchend', endTouch);
            panel.removeEventListener('touchcancel', endTouch);
            panel.removeEventListener('pointerdown', startPointer);
            panel.removeEventListener('dragstart', preventNativeDrag);
            stopTouchTracking();
            stopPointerTracking();
            gesture = null;
            clearDragPosition();
        };
    }, [isOpen, panelRef, dimRef]);
}
