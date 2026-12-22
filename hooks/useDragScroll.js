import {useCallback, useRef} from "react";

// 마우스가 이 거리(px)보다 많이 움직여야 끌기로 본다. 그보다 적게 움직이고 놓으면 그냥 클릭이다
const DRAG_START_DISTANCE = 5;

// 스냅 줄(배너)을 놓을 때 끈 방향으로 줄 폭의 이 비율만큼 더 간 자리에서 가장 가까운 스냅 자리로 간다
// 줄 폭을 다 쓰는 카드는 카드 폭의 20% 넘게 끌면 다음 카드로 넘어간다
const SNAP_DIRECTION_RATIO = 0.3;

// 스냅 자리로 부드럽게 옮기다 이 시간(ms)이 지나도 다 옮겼다는 scrollend 가 오지 않으면 그 자리로 바로 옮긴다
// scrollend 를 지원하지 않는 브라우저, 창이 가려져 화면을 그리지 않아 부드러운 이동이 멈춘 경우, 옮기는 도중 휠로 끊은 경우다
const SNAP_SETTLE_TIMEOUT = 1000;

// 줄 안 자식들이 멈추는 scrollLeft 자리. 자식의 scroll-snap-align 가로 값(start, center, end)으로 구한다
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

// element 에 마우스 끌기를 건다. 건 것을 모두 푸는 함수를 돌려준다
const attachDragScroll = (element) => {
    // 지금 누르고 있는 마우스. 놓으면 null
    let pressState = null;
    // 이번에 끌었는지. 끌고 놓을 때 오는 클릭을 줄 안 버튼, 링크에 보내지 않는 데 쓴다
    let hasDragged = false;
    // 이 훅이 스냅을 꺼둔 상태인지 (끄는 동안, 놓은 뒤 스냅 자리로 옮기는 동안)
    let isSnapTurnedOff = false;
    // 놓은 뒤 스냅 자리로 옮기는 중이면 그 기다림(타이머, scrollend)을 푸는 함수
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

    // 놓은 자리에서 끈 방향의 스냅 자리로 부드럽게 옮기고, 다 옮긴 뒤 스냅을 되돌린다
    // Chrome 은 스냅을 되돌려도 자리를 다시 맞추지 않아서, 스냅 자리에 닿기 전에 되돌리면 카드 사이에 걸린 채 남는다
    // 그래서 scrollend 로 닿은 것을 보고 되돌리고, 닿지 못했으면 시간이 지난 뒤 그 자리로 바로 옮기고 되돌린다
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

        // 끌던 중의 스크롤이 늦게 끝났다고 오는 scrollend 는 넘기고, 스냅 자리에 닿았을 때 마친다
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

    // 놓음은 window 에서 받는다. 끌기 전(5px 이하)에는 마우스를 잡지 않아서, 줄 밖에서 놓으면 줄로 오지 않는다
    const handlePointerEnd = (event) => {
        if (pressState === null || event.pointerId !== pressState.pointerId) return;

        window.removeEventListener('pointerup', handlePointerEnd);
        window.removeEventListener('pointercancel', handlePointerEnd);
        const {isDragging, startScrollLeft, hasSnap} = pressState;
        pressState = null;
        if (!isDragging) return;

        element.style.userSelect = '';
        if (hasSnap) settleToSnap(startScrollLeft);
        // 클릭은 놓은 바로 뒤에 온다. 클릭이 오지 않은 경우(줄 밖에서 놓음)에도 다음 키보드 클릭을 막지 않게 그 뒤에 푼다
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

        // 브라우저 창 밖에서 버튼을 떼서 놓음이 오지 않았으면, 버튼이 떼어진 채 움직일 때 놓은 것으로 본다
        if ((event.buttons & 1) === 0) {
            handlePointerEnd(event);
            return;
        }

        const distance = event.clientX - pressState.startX;
        if (!pressState.isDragging) {
            if (Math.abs(distance) <= DRAG_START_DISTANCE) return;

            // 끌기를 시작하면 줄 밖으로 나가도 마우스를 따라가게 잡고, 글자 선택과 스냅(끄는 동안 자리를 당긴다)을 끈다
            // 앞서 놓은 배너가 아직 스냅 자리로 옮기는 중이면 그 이동을 멈추고 꺼둔 스냅을 그대로 이어받는다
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

    // 끌고 놓을 때 브라우저가 보내는 클릭을 막아 칩, 배너가 눌리지 않게 한다 (줄에서 먼저 받도록 capture)
    const handleClick = (event) => {
        if (!hasDragged) return;

        hasDragged = false;
        event.preventDefault();
        event.stopPropagation();
    };

    // 줄 안 링크, 이미지를 끌면 브라우저가 파일 끌기를 시작해 줄 끌기가 끊겨서 막는다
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

// PC 마우스로 가로 스크롤 줄(칩 줄, 배너, 날짜 줄)을 끌어 넘긴다. 돌려준 ref 를 overflow-x-auto 요소에 붙인다
// 휴대폰 터치와 펜은 브라우저 기본 스와이프를 그대로 쓴다 (마우스만 받는다). 스크롤바는 scrollbar-hidden 으로 숨긴다
// 5px 넘게 움직여야 끌기로 보고, 끌고 놓을 때의 클릭은 막아 칩이나 배너가 눌리지 않는다
// 스크롤 스냅 줄(배너)은 끄는 동안 스냅을 끄고, 놓으면 끈 방향의 가까운 스냅 자리로 부드럽게 옮긴다
// 요소가 나중에 그려지거나 바뀌어도 걸리게 ref 콜백으로 붙인다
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
