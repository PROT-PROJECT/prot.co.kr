'use client';

import {useRef} from "react";
import useOverlayLock from "@/hooks/useOverlayLock";

// 약관 글을 보던 화면 위에 겹쳐 띄운다. 가입 화면 약관 동의의 보기와 위치 동의 모달의 약관 보기가 쓴다
// 화면을 옮기면 가입 화면에 입력한 값과 인증 상태가 사라져서 옮기지 않는다. 뒤로가기, 기기 뒤로가기는 닫기다
// 공용 모달과 같은 z-50 이라 화면 순서로 겹친다. 위치 동의 모달 뒤에 그려서 그 위에 뜨고, 레이아웃의 알림(DialogHost)과 세션 만료 모달은 이 글 위에 뜬다
// Policy: 띄울 약관 글 컴포넌트 (UserTermsPolicy 등. onClose 를 받아 PolicyDocument 로 그린다), label: 스크린리더가 읽는 약관 이름, onClose: 닫기
// children: 약관 글이 아닌 화면 전체를 겹쳐 띄울 때 (취소 규정 변경, 자동 완료 수업). Policy 대신 그린다
export default function PolicyOverlay({Policy, label, onClose, children}) {
    const panelRef = useRef(null);
    useOverlayLock(true, panelRef, onClose);

    return (
        <div ref={panelRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className="fixed inset-0 z-50 mx-auto max-w-[var(--app-max-width)] overflow-y-auto overscroll-contain bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-left outline-none dark:bg-[var(--prot-dark-background-main)]">
            {children ?? <Policy onClose={onClose}/>}
        </div>
    );
}
