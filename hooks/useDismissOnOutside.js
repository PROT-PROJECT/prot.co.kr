import {useEffect} from "react";
import {pushOverlayClose} from "@/lib/util/overlayStack";

// 펼친 메뉴를 메뉴 바깥을 누르거나 Esc 를 누르면 닫는다. Esc 로 닫으면 초점을 메뉴를 연 버튼으로 돌린다
// 열려있는 동안 닫기 함수를 겹친 화면 목록(overlayStack)에 올려, 안드로이드 기기 뒤로가기도 메뉴를 닫게 한다. 아이폰 앱의 밀어서 뒤로가기는 그동안 꺼진다
// 대표 웹 행 메뉴(OwnerRowMenu), 헬스장 바꾸기 메뉴(OwnerGymSwitchMenu), 머리줄 검색 결과 목록(OwnerHeaderSearch), 트레이너앱 홈 근무 센터 목록(TrainerCenterSelect), (i) 안내(InfoTip)가 쓴다
// isOpen: 메뉴 열림, onClose: 메뉴 닫기, wrapperRef: 버튼과 메뉴를 감싼 요소 (이 안을 누르면 닫지 않는다), buttonRef: 메뉴를 연 버튼
export default function useDismissOnOutside(isOpen, onClose, wrapperRef, buttonRef) {
    useEffect(() => {
        if (!isOpen) return;
        const closeOnOutside = event => {
            if (!wrapperRef.current.contains(event.target)) onClose();
        };
        const closeOnEscape = event => {
            if (event.key !== 'Escape') return;
            onClose();
            buttonRef.current.focus();
        };
        document.addEventListener('pointerdown', closeOnOutside);
        document.addEventListener('keydown', closeOnEscape);
        const removeOverlayClose = pushOverlayClose(onClose);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutside);
            document.removeEventListener('keydown', closeOnEscape);
            removeOverlayClose();
        };
    }, [isOpen, onClose, wrapperRef, buttonRef]);
}
