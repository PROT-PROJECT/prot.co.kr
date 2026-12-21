import {useCallback, useRef} from "react";

const DRAG_START_DISTANCE = 5;

const SNAP_DIRECTION_RATIO = 0.3;

const SNAP_SETTLE_TIMEOUT = 1000;

const getSnapPositions = (element) => {
    const maxScrollLeft = element.scrollWidth - element.clientWidth;
    const contentLeft = element.getBoundingClientRect().left + element.clientLeft - element.scrollLeft;

    return Array.from(element.children).flatMap(child => {
        const align = getComputedStyle(child).scrollSnapAlign.split(' ').at(-1);
        const rect = child.getBoundingClientRect();
        const childLeft = rect.left - contentLeft;
        const alignedScrollLefts = {
            start: childLeft,
            center: childLeft + rect.width / 2 - element.clientWidth / 2,
            end: childLeft + rect.width - element.clientWidth,
        };
        if (!(align in alignedScrollLefts)) return [];

        return [Math.min(Math.max(alignedScrollLefts[align], 0), maxScrollLeft)];
    });
};

const attachDragScroll = (element) => {
    let pressState = null;
    let hasDragged = false;
    let isSnapTurnedOff = false;
    let cancelSettle = null;

    const stopSettle = () => {
        if (cancelSettle === null) return;
        cancelSettle();
        cancelSettle = null;
    };

    const turnSnapOff = () => {
        element.style.scrollSnapType = 'none';
        isSnapTurnedOff = true;
    };

    const turnSnapOn = () => {
        element.style.scrollSnapType = '';
        isSnapTurnedOff = false;
    };

    const settleToSnap = (startScrollLeft) => {
        const snapPositions = getSnapPositions(element);
        if (snapPositions.length === 0) {
            turnSnapOn();
            return;
        }

        const dragDirection = Math.sign(element.scrollLeft - startScrollLeft);
        const projectedScrollLeft = element.scrollLeft + dragDirection * element.clientWidth * SNAP_DIRECTION_RATIO;
        const targetScrollLeft = snapPositions.reduce((nearest, position) => (Math.abs(position - projectedScrollLeft) < Math.abs(nearest - projectedScrollLeft) ? position : nearest));

        const finishSettle = () => {
            stopSettle();
            element.scrollLeft = targetScrollLeft;
            turnSnapOn();
        };

        if (Math.abs(targetScrollLeft - element.scrollLeft) < 1) {
            finishSettle();
            return;
        }

        const handleScrollEnd = () => {
            if (Math.abs(element.scrollLeft - targetScrollLeft) < 1) finishSettle();
        };
        const settleTimer = setTimeout(finishSettle, SNAP_SETTLE_TIMEOUT);
        element.addEventListener('scrollend', handleScrollEnd);
        cancelSettle = () => {
            clearTimeout(settleTimer);
            element.removeEventListener('scrollend', handleScrollEnd);
        };
        element.scrollTo({left: targetScrollLeft, behavior: 'smooth'});
    };

    const handlePointerEnd = (event) => {
        if (pressState === null || event.pointerId !== pressState.pointerId) return;

        window.removeEventListener('pointerup', handlePointerEnd);
        window.removeEventListener('pointercancel', handlePointerEnd);
        const {isDragging, startScrollLeft, hasSnap} = pressState;
        pressState = null;
        if (!isDragging) return;

        element.style.userSelect = '';
        if (hasSnap) settleToSnap(startScrollLeft);
        setTimeout(() => {
            hasDragged = false;
        }, 0);
    };

    const handlePointerDown = (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;

        hasDragged = false;
        pressState = {pointerId: event.pointerId, startX: event.clientX, startScrollLeft: element.scrollLeft, isDragging: false, hasSnap: false};
        window.addEventListener('pointerup', handlePointerEnd);
        window.addEventListener('pointercancel', handlePointerEnd);
    };

    const handlePointerMove = (event) => {
        if (pressState === null || event.pointerId !== pressState.pointerId) return;

        if ((event.buttons & 1) === 0) {
            handlePointerEnd(event);
            return;
        }

        const distance = event.clientX - pressState.startX;
        if (!pressState.isDragging) {
            if (Math.abs(distance) <= DRAG_START_DISTANCE) return;

            pressState.isDragging = true;
            hasDragged = true;
            element.setPointerCapture(event.pointerId);
            window.getSelection()?.removeAllRanges();
            element.style.userSelect = 'none';
            stopSettle();
            pressState.hasSnap = isSnapTurnedOff || getComputedStyle(element).scrollSnapType !== 'none';
            if (pressState.hasSnap) turnSnapOff();
        }

        element.scrollLeft = pressState.startScrollLeft - distance;
    };

    const handleClick = (event) => {
        if (!hasDragged) return;

        hasDragged = false;
        event.preventDefault();
        event.stopPropagation();
    };

    const preventNativeDrag = (event) => event.preventDefault();

    element.addEventListener('pointerdown', handlePointerDown);
    element.addEventListener('pointermove', handlePointerMove);
    element.addEventListener('click', handleClick, true);
    element.addEventListener('dragstart', preventNativeDrag);

    return () => {
        stopSettle();
        window.removeEventListener('pointerup', handlePointerEnd);
        window.removeEventListener('pointercancel', handlePointerEnd);
        element.removeEventListener('pointerdown', handlePointerDown);
        element.removeEventListener('pointermove', handlePointerMove);
        element.removeEventListener('click', handleClick, true);
        element.removeEventListener('dragstart', preventNativeDrag);
        element.style.userSelect = '';
        if (isSnapTurnedOff) turnSnapOn();
    };
};

export default function useDragScroll() {
    const detachRef = useRef(null);

    return useCallback((element) => {
        if (detachRef.current !== null) {
            detachRef.current();
            detachRef.current = null;
        }
        if (element !== null) detachRef.current = attachDragScroll(element);
    }, []);
}
