'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";

// 앱 가운데 모달 틀. Figma 프로토타입의 OVERLAY (CENTER, DISSOLVE 0.3초 EASE_OUT) 를 그린다
// 예약완료(1:8054), 문의 완료(1:5612), 회원탈퇴_modal(1:5674) 이 이 방식으로 뜬다
// 열고 닫는 전환, 딤, 뒤 화면 스크롤 잠금, 초점 이동을 맡는다. 모달 안 내용과 모양(모서리, 배경, 여백, 그림자)은 쓰는 쪽이 정한다
// 닫을 때는 Figma CLOSE 에 전환 값이 없어서 여는 전환을 시간상 거꾸로 돌린다 (같은 시간, EASE_IN)
// Figma 모달은 390 화면에서 342px (양옆 24px) 이라, 화면 폭이 달라도 양옆 24px 을 두고 폭을 채운다. 양옆이 다른 모달(수업 만족도 응답 완료 358px)은 sidePaddingClassName 으로 바꾼다
// 모달은 화면 가운데에 두므로 위아래 모두 상태바(위 안전 영역) 높이와 24px 을 남긴 높이까지만 커지고, 넘치면 모달 안에서 스크롤한다
//   앱 웹뷰는 상태바 밑까지 그려서, 안드로이드에서 키보드가 올라와 화면 높이(dvh)가 줄면 입력칸이 많은 모달(PT 상품 등록)이 상태바 밑까지 올라갔다

// isOpen: 열림 여부, onClose: 닫기
// closeOnDimClick: 딤을 누르면 닫는지 (Figma overlayBackgroundInteraction 이 CLOSE_ON_CLICK_OUTSIDE 이면 true)
//   Figma 가 NONE 이어도 닫아서 잃는 것이 없는 모달(입력값이 없고, 닫을 때 다른 화면으로 넘어가지 않음)은 true 로 둔다 (퍼블리싱 결정 겹쳐 띄우는 화면)
// dimClassName: 딤 색 (Figma overlayBackground, 예: bg-[rgba(0,0,0,0.45)])
// panelClassName: 모달 모양
// labelledBy: 모달 제목 요소의 id
// sidePaddingClassName: 모달 양옆 여백 (기본 24px)
export default function CenterModal({isOpen, onClose, closeOnDimClick = false, dimClassName, panelClassName, labelledBy, sidePaddingClassName = 'px-[24px]', children}) {
    const panelRef = useRef(null);
    // 기기 뒤로가기도 onClose 를 부른다. 버튼으로만 끝나는 모달은 그 버튼과 같은 동작을 onClose 로 넘긴다 (딤을 눌러 닫히는지는 closeOnDimClick 이 따로 정한다)
    useOverlayLock(isOpen, panelRef, onClose);

    return (
        // 닫을 때만 visibility 전환을 둬서 모달이 다 사라진 뒤에 숨긴다. 열 때도 두면 첫 프레임이 숨김이라 초점을 옮길 수 없다
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div
                onClick={closeOnDimClick ? onClose : undefined}
                className={`absolute inset-0 transition-opacity duration-300 ${dimClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}
            />
            {/* 모달 둘레 빈 곳을 눌러도 딤이 받도록 이 상자는 누르기를 통과시킨다 */}
            <div className={`pointer-events-none relative mx-auto flex h-full max-w-[var(--app-max-width)] items-center justify-center ${sidePaddingClassName}`}>
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={labelledBy}
                    tabIndex={-1}
                    className={`pointer-events-auto max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-top)-48px)] w-full overflow-y-auto overscroll-contain outline-none transition-opacity duration-300 ${panelClassName} ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
