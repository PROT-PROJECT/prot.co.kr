import {useEffect, useRef} from "react";
import {pushOverlayClose} from "@/lib/util/overlayStack";

// 지금 열려 있는 겹쳐 띄운 화면 수와, 처음 잠그기 전 스크롤 값
// 바텀시트 위에 모달을 겹쳐 띄운 채 다른 화면으로 가면 둘이 같은 때에 닫히는데, 닫히는 순서와 상관없이 마지막 하나가 닫힐 때만 스크롤을 되돌린다
let openOverlayCount = 0;
let originalOverflow = '';

// 겹쳐 띄운 화면(바텀시트, 가운데 모달)이 열려 있는 동안 뒤 화면 스크롤을 막고 초점을 띄운 화면으로 옮긴다
// 닫히면 스크롤을 되돌리고 초점을 연 버튼으로 돌린다
// 열려있는 동안 닫기 함수를 겹친 화면 목록(overlayStack)에 올려, 안드로이드 기기 뒤로가기가 맨 위 화면을 닫게 한다. 아이폰 앱의 밀어서 뒤로가기는 그동안 꺼진다
// isOpen: 열림 여부, panelRef: 띄운 화면 요소 (tabIndex={-1})
// onClose: 기기 뒤로가기로 닫을 때 부를 함수. 버튼으로만 끝나는 화면은 그 버튼과 같은 동작을 넘긴다. 비워 두면 뒤로가기를 눌러도 아무것도 하지 않는다
export default function useOverlayLock(isOpen, panelRef, onClose) {
    // 열려있는 동안 화면이 다시 그려져 onClose 가 바뀌어도 마지막 onClose 를 부른다
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;
        const rootElement = document.documentElement;
        const opener = document.activeElement;
        if (openOverlayCount === 0) originalOverflow = rootElement.style.overflow;
        openOverlayCount += 1;
        rootElement.style.overflow = 'hidden';
        panelRef.current.focus({preventScroll: true});
        const removeOverlayClose = pushOverlayClose(() => onCloseRef.current?.());
        return () => {
            removeOverlayClose();
            openOverlayCount -= 1;
            if (openOverlayCount === 0) rootElement.style.overflow = originalOverflow;
            opener.focus({preventScroll: true});
        };
    }, [isOpen, panelRef]);
}
