'use client';

import {useEffect, useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import {closeTopOverlay} from "@/lib/util/overlayStack";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

// 대표 웹 오른쪽 패널 틀. Figma 프로토타입의 OVERLAY (화면 오른쪽 끝에 붙는 높이 960 패널, MOVE_IN LEFT 0.3초 EASE_OUT) 를 그린다
// 회원 관리03_메시지(1:15136), 공지 이벤트03_미리보기(1:15118), 설정01.1_센터 미리보기(1:15198) 가 이 방식으로 뜬다
// 열고 닫는 전환, 딤, 뒤 화면 스크롤 잠금, 초점 이동을 맡는다. 패널 안 내용과 모양(폭, 배경, 그림자)은 쓰는 쪽이 정한다
// 닫을 때는 Figma CLOSE 에 전환 값이 없어서 여는 전환을 시간상 거꾸로 돌린다 (오른쪽으로, 같은 시간, EASE_IN)

// isOpen: 열림 여부
// dimClassName: 딤 색 (Figma overlayBackground, 예: bg-[rgba(0,0,0,0.45)])
// closeOnDimClick: 딤, Esc, 기기 뒤로가기로 닫는지. 저장하거나 보내지 않은 글이 있으면 false 를 줘 X 버튼으로만 닫게 한다
// onClose: 딤, Esc, 기기 뒤로가기로 닫을 때 부른다
// panelClassName: 패널 모양 (폭 등)
// labelledBy: 패널 제목 요소의 id
// resetScrollOnOpen: 열 때마다 패널 스크롤을 맨 위로 올린다. 패널은 닫혀도 그려둔 채라, 주지 않으면 다시 열 때 이전에 내린 위치부터 보인다
//   안쪽 칸이 따로 스크롤되는 패널(대화, 미리보기)은 패널 자체가 스크롤되지 않아 이 값으로 올라가지 않는다
// 옆 창 위에 모달이나 옆 창이 더 떠 있으면 맨 위의 것만 닫는다. 같은 함수는 여러 번 걸어도 한 번만 불린다
const closeOnEscape = event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) closeTopOverlay();
};
let openPanelCount = 0;

export default function SidePanel({isOpen, onClose, closeOnDimClick = true, dimClassName, panelClassName, labelledBy, resetScrollOnOpen = false, children}) {
    const panelRef = useRef(null);
    useOverlayLock(isOpen, panelRef, closeOnDimClick ? onClose : undefined);

    useEffect(() => {
        if (!isOpen) return;
        openPanelCount += 1;
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            openPanelCount -= 1;
            if (openPanelCount === 0) document.removeEventListener('keydown', closeOnEscape);
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && resetScrollOnOpen) panelRef.current.scrollTop = 0;
    }, [isOpen, resetScrollOnOpen]);

    return (
        // 닫을 때만 visibility 전환을 둬서 패널이 다 나간 뒤에 숨긴다. 열 때도 두면 첫 프레임이 숨김이라 초점을 옮길 수 없다
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div onClick={closeOnDimClick ? onClose : undefined} className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}/>
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                tabIndex={-1}
                className={`absolute top-0 right-0 h-full max-w-full overflow-y-auto overscroll-contain outline-none transition-[translate] duration-300 ${panelClassName} ${isOpen ? `translate-x-0 ${openEasingClassName}` : `translate-x-full ${closeEasingClassName}`}`}
            >
                {children}
            </div>
        </div>
    );
}
