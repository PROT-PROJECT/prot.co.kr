'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import useSwipeToClose from "@/hooks/useSwipeToClose";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

// 앱 바텀시트 틀. Figma 프로토타입의 OVERLAY (BOTTOM_CENTER, MOVE_IN TOP 0.3초 EASE_OUT) 를 그린다
// 열고 닫는 전환, 딤, 뒤 화면 스크롤 잠금, 초점 이동, 딤 누르기와 끌어내리기 닫기를 맡는다. 시트 안 내용과 모양(모서리, 배경, 여백, 그림자, 높이)은 쓰는 쪽이 정한다 (최대 높이는 아래)
// 아래 안전 영역(홈 인디케이터 자리)도 쓰는 쪽이 시트 아래 여백에 더한다. 높이를 정한 시트는 높이에도 더해 안쪽 내용 영역을 Figma 높이대로 둔다
// 닫을 때는 Figma CLOSE 에 전환 값이 없어서 여는 전환을 시간상 거꾸로 돌린다 (아래로, 같은 시간, EASE_IN)
// 딤을 누르거나 시트를 아래로 끌어내리면 닫힌다 (useSwipeToClose, 휴대폰은 손가락, PC 는 마우스). Figma 는 배경 클릭이 NONE 이고 끌기 연결이 없지만, Capacitor 앱에서 모바일 바텀시트처럼 닫히게 더했다 (사용자 지시 11-24)
// 최대 높이는 틀이 정한다. 시트는 위 안전 영역(상태바) 아래로 48px 을 남긴 높이까지만 커진다 (프로필 미리보기 시트와 같은 위 간격). 앱 웹뷰는 상태바 밑까지 그려서, 안드로이드에서 키보드가 올라와 화면 높이(dvh)가 줄면 높이를 정한 시트가 상태바 밑까지 올라갔다
//   쓰는 쪽에서 max-h 를 더 줘도 Tailwind 가 만든 css 순서에 따라 이 값이 이길 수 있다 (결제 시트의 max-h-[90dvh] 는 전부터 적용되지 않았다). 이 높이를 넘는 내용은 쓰는 쪽이 시트 안 스크롤로 받는다

// isOpen: 열림 여부
// onClose: 닫기. 딤을 누르거나 시트를 끌어내리면 부른다. 시트 안 손잡이나 취소와 같은 닫기를 넘긴다 (손잡이로 닫을 때 고른 값을 버리는 시트는 버리는 닫기)
// dimClassName: 딤 색 (Figma overlayBackground, 예: bg-[rgba(0,0,0,0.45)])
// panelClassName: 시트 모양
// labelledBy: 시트 제목 요소의 id
export default function BottomSheet({isOpen, onClose, dimClassName, panelClassName, labelledBy, children}) {
    const panelRef = useRef(null);
    const dimRef = useRef(null);
    useOverlayLock(isOpen, panelRef, onClose);
    useSwipeToClose(isOpen, onClose, panelRef, dimRef);

    return (
        // 닫을 때만 visibility 전환을 둬서 시트가 다 내려간 뒤에 숨긴다. 열 때도 두면 첫 프레임이 숨김이라 초점을 옮길 수 없다
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div ref={dimRef} onClick={onClose} className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}/>
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                tabIndex={-1}
                className={`absolute inset-x-0 bottom-0 mx-auto max-h-[calc(100dvh-env(safe-area-inset-top)-48px)] max-w-[var(--app-max-width)] outline-none transition-[translate] duration-300 ${panelClassName} ${isOpen ? `translate-y-0 ${openEasingClassName}` : `translate-y-full ${closeEasingClassName}`}`}
            >
                {children}
            </div>
        </div>
    );
}
