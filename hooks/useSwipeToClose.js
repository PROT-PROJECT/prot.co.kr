import {useEffect, useRef} from "react";

// 손가락이나 마우스가 이 거리(px)만큼 움직이면 시트를 끌지, 안쪽을 스크롤할지 정한다
// 기기가 스크롤을 시작하기 전에 정해야 스크롤을 막을 수 있어서 짧게 잡는다
const DRAG_DECIDE_DISTANCE = 6;

// 손가락으로 이 거리(px)보다 적게 끌고 놓으면 누르기로 보고 놓은 자리의 버튼이 눌리게 둔다 (버튼을 누르다 손가락이 조금 밀린 경우)
// 마우스는 끌기로 정해지면 늘 막는다 (마우스 클릭은 움직인 거리와 상관없이 같은 요소에서 누르고 떼면 온다)
const CLICK_BLOCK_DISTANCE = 12;

// 시트 높이의 이 비율보다 많이 끌어내리고 놓으면 닫는다
const CLOSE_DISTANCE_RATIO = 0.25;

// 놓기 직전 아래로 움직이던 빠르기(px/ms)가 이보다 빠르면 조금만 끌어내려도 닫는다
const CLOSE_VELOCITY = 0.4;

// 이 시간(ms)보다 오래 멈췄다가 놓으면 빠르기를 0 으로 본다 (빠르게 끌다가 멈춘 뒤 놓았을 때 닫히지 않게)
const VELOCITY_HOLD_TIME = 100;

// 마우스로 누르면 끌기 대신 글자 선택, 값 고르기를 하는 입력칸. 여기서 누른 마우스는 시트를 끌지 않는다
const MOUSE_INPUT_SELECTOR = 'input, textarea, select';

// 누른 요소부터 시트까지 올라가며, 위로 스크롤할 거리가 남은 상자가 있는지 본다. 있으면 아래로 움직여도 시트를 끌지 않고 그 상자를 스크롤한다
const hasScrolledContent = (target, panel) => {
    for (let element = target; element !== null; element = element.parentElement) {
        if (element.scrollTop > 0) return true;
        if (element === panel) return false;
    }
    return false;
};

// 마우스로 누른 자리가 스크롤바인지. 스크롤바는 스크롤되는 요소의 안쪽 영역(clientWidth, clientHeight) 밖에 있다
// 인라인 요소는 clientWidth 가 0 이라 스크롤되는 요소인지부터 본다
const isOnScrollbar = (event) => {
    const {target} = event;
    const isOnVerticalScrollbar = target.scrollHeight > target.clientHeight && event.offsetX >= target.clientWidth;
    const isOnHorizontalScrollbar = target.scrollWidth > target.clientWidth && event.offsetY >= target.clientHeight;

    return isOnVerticalScrollbar || isOnHorizontalScrollbar;
};

const findTouch = (touchList, identifier) => Array.from(touchList).find(touch => touch.identifier === identifier);

// 바텀시트를 손가락이나 마우스로 아래로 끌어내려 닫는다 (BottomSheet)
// 시트 안이 맨 위에 있을 때 아래로 움직이면 시트를 끈다. 위나 옆으로 움직이거나 안쪽이 스크롤된 상태면 원래대로 스크롤한다. 슬라이더(input range)를 누르면 시트를 끌지 않는다
// 끄는 동안 시트는 손가락을 따라 내려가고 딤은 내려간 만큼 옅어진다. 놓았을 때 시트 높이의 1/4 보다 많이 내렸거나 빠르게 밀어 내렸으면 닫고, 아니면 제자리로 돌아간다
// 휴대폰은 터치 이벤트로, PC 는 마우스 포인터 이벤트로 받는다 (마우스는 입력칸, 스크롤바에서 누르면 끌지 않는다). 끌고 놓은 자리의 버튼은 눌리지 않는다
// isOpen: 열림 여부, onClose: 닫기, panelRef: 시트 요소, dimRef: 딤 요소
export default function useSwipeToClose(isOpen, onClose, panelRef, dimRef) {
    // 끄는 도중에 화면이 다시 그려져 onClose 가 바뀌어도 이벤트를 다시 걸지 않게(끄던 손가락을 놓치지 않게) 마지막 onClose 를 ref 로 부른다
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;

        const panel = panelRef.current;
        const dim = dimRef.current;
        // 지금 지켜보는 손가락이나 마우스 하나 (kind: touch, mouse). 시트를 끌지 않기로 한 것은 isIgnored 로 남겨두고 놓을 때 지운다
        let gesture = null;
        // 지켜보는 손가락을 처음 누른 요소
        // 터치 이벤트는 처음 누른 요소로만 가서, 누르는 동안 그 요소가 화면에서 빠지면(스켈레톤이 내용으로 바뀜 등) 시트까지 올라오지 않는다. 그때는 이 요소에 건 리스너가 받는다
        let touchTarget = null;

        // 시트와 딤을 끄는 자리로 옮긴다. 끄는 동안은 전환 없이 바로 따라간다
        const followDrag = (distance) => {
            panel.style.transition = 'none';
            panel.style.translate = `0 ${distance}px`;
            dim.style.transition = 'none';
            dim.style.opacity = String(Math.max(1 - distance / gesture.panelHeight, 0));
        };

        // 끄는 자리를 지우면 BottomSheet 클래스의 전환으로 제자리(열림) 또는 아래(닫힘)로 간다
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

        // 움직인 자리를 받아 시트를 끈다. 시트를 끌고 있으면 true (기기의 스크롤, 글자 선택을 막는 데 쓴다)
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

        // 놓았을 때 닫을지 정하고 끄는 자리를 지운다. 시트를 끌었으면 끈 거리(px), 끌지 않았으면 null 을 돌려준다 (놓은 자리의 클릭을 막을지 정하는 데 쓴다)
        // isCanceled: 기기가 터치를 취소했거나 놓은 것을 받지 못했는지 (취소면 닫지 않는다)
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

        // 시트에 미리 걸어 둔다. 터치를 시작한 뒤에 건 리스너로는 기기가 그 터치의 스크롤을 막지 못할 수 있다
        const moveTouch = (event) => {
            if (gesture === null || gesture.kind !== 'touch' || gesture.isIgnored) return;

            const touch = findTouch(event.touches, gesture.id);
            if (touch === undefined) return;

            // 시트를 끄는 동안 기기가 안쪽이나 화면을 스크롤하지 않게 한다
            if (moveGesture(touch.clientX, touch.clientY, event.timeStamp) && event.cancelable) event.preventDefault();
        };

        // 손가락을 떼거나 기기가 터치를 취소했을 때 (touchend, touchcancel)
        const endTouch = (event) => {
            if (gesture === null || gesture.kind !== 'touch' || findTouch(event.changedTouches, gesture.id) === undefined) return;

            stopTouchTracking();
            const distance = endGesture(event.timeStamp, event.type === 'touchcancel');
            // 끌다가 놓은 자리의 버튼이 눌리지 않게 한다
            if (distance !== null && distance >= CLICK_BLOCK_DISTANCE && event.cancelable) event.preventDefault();
        };

        // 처음 누른 요소에 건 리스너. 그 요소가 시트 안에 있으면 시트에 건 리스너가 받으므로, 화면에서 빠졌을 때만 받는다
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
            // 화면에 손가락이 하나뿐이면 새로 누른 것이다. 끝을 받지 못한 이전 손가락이 남아있으면 지운다
            if (event.touches.length === 1 && gesture !== null && gesture.kind === 'touch') {
                stopTouchTracking();
                gesture = null;
                clearDragPosition();
            }
            // 다른 손가락이나 마우스를 지켜보는 중이면 새 손가락은 받지 않는다
            if (gesture !== null) return;

            const touch = event.changedTouches[0];
            // 두 손가락으로 누르거나 슬라이더 손잡이를 누르면 시트를 끌지 않는다
            const isIgnored = event.touches.length > 1 || event.target.closest('input[type="range"]') !== null;
            startGesture('touch', touch.identifier, touch.clientX, touch.clientY, event.timeStamp, event.target, isIgnored);
            touchTarget = event.target;
            touchTarget.addEventListener('touchmove', moveRemovedTargetTouch, {passive: false});
            touchTarget.addEventListener('touchend', endRemovedTargetTouch);
            touchTarget.addEventListener('touchcancel', endRemovedTargetTouch);
        };

        // 끌고 놓을 때 브라우저가 보내는 클릭을 한 번 막는다. 클릭은 놓은 바로 뒤에 오고, 오지 않으면(시트 밖에서 놓음) 그 뒤에 푼다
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

        // 마우스는 시트 밖(딤 위)까지 끌고 가서 놓을 수 있어 움직임과 놓기를 window 에서 받는다
        const movePointer = (event) => {
            if (gesture === null || gesture.kind !== 'mouse' || event.pointerId !== gesture.id) return;

            // 왼쪽 버튼이 떼어졌는데 pointerup 을 받지 못했으면(창 밖에서 뗌 등) 그 자리에서 끝내고 시트는 제자리로 둔다
            if ((event.buttons & 1) === 0) {
                stopPointerTracking();
                endGesture(event.timeStamp, true);
                return;
            }
            if (gesture.isIgnored) return;

            const wasDragging = gesture.isDragging;
            // 끌기를 시작하면 누르는 동안 잡힌 글자 선택을 지우고 더 잡히지 않게 한다
            if (moveGesture(event.clientX, event.clientY, event.timeStamp) && !wasDragging) {
                window.getSelection()?.removeAllRanges();
                panel.style.userSelect = 'none';
            }
        };

        const startPointer = (event) => {
            // 손가락은 위 터치 이벤트가 맡고, 여기서는 마우스 왼쪽 버튼만 받는다
            if (event.pointerType !== 'mouse' || event.button !== 0) return;

            // 끝을 받지 못한 이전 마우스가 남아있으면 지운다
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

        // 시트 안 이미지, 링크를 마우스로 끌면 브라우저가 파일 끌기를 시작해 시트 끌기가 끊겨서 막는다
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
            // 끄는 도중에 시트가 닫히면(저장 성공 등) 끄는 자리를 지워 닫히는 전환으로 이어지게 한다
            clearDragPosition();
        };
    }, [isOpen, panelRef, dimRef]);
}
