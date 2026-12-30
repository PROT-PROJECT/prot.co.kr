'use client';

import {useEffect, useRef} from "react";
import {useRouter} from "next/navigation";
import {showConfirm} from "@/lib/util/dialog";
import {pushLeaveConfirm} from "@/lib/util/overlayStack";

export const askDiscard = () => showConfirm({
    title: '저장하지 않고 나갈까요?',
    description: '편집한 내용은 저장되지 않아요.',
    confirmLabel: '나가기',
    cancelLabel: '계속 편집하기',
    isDestructive: true,
});

/*
 * 저장하지 않은 수정이 있는 화면을 떠나기 전에 '저장하지 않고 나갈까요?' 를 묻는다 (트레이너앱 프로필 편집, Figma 에 없음. 퍼블리싱 결정 트레이너앱 프로필 편집)
 * isLeaveGuarded 인 동안
 *   뒤로가기 버튼(BackButton), 안드로이드 기기 뒤로가기(AppBackButton), 푸시 열기(AppPushNotifications)는 화면을 옮기기 전에 묻는다 (lib/util/overlayStack 의 confirmLeave)
 *   화면 안 링크(소속 센터 시트의 헬스장 추가하기 등)는 누르면 이동을 멈추고 물은 뒤 나가기를 누르면 그 주소로 간다
 *   아이폰 앱의 밀어서 뒤로가기는 물을 틈이 없어 끈다 (overlayStack)
 *   묻는 창이 떠 있거나 그 답에 따른 일(임시저장)이 끝나기 전에 또 물으면 false 다 (같은 답에 이동이 하나씩 더 붙지 않게)
 *   나가기를 눌렀는데 화면이 바뀌지 않았으면(푸시의 센터 고르기 실패, 기록이 없어 종료 안내만 뜬 기기 뒤로가기) 다음에 나갈 때 다시 묻는다
 * 저장한 뒤 돌아가기처럼 화면이 직접 옮기는 이동(router)은 묻지 않는다
 * ask: 묻는 창을 화면이 따로 그릴 때 넘긴다 (나가면 true 로 끝나는 Promise). 비우면 아래 '저장하지 않고 나갈까요?' 창이다
 * PC 브라우저의 뒤로가기 버튼, 새로고침, 탭 닫기는 묻지 않는다 (브라우저 기본 창으로만 물을 수 있어서다)
 */
// exemptPath: 이 주소로 시작하는 링크는 묻지 않는다 (편집 흐름 안의 하위 화면)
export default function useLeaveConfirm(isLeaveGuarded, ask = askDiscard, exemptPath = null) {
    const router = useRouter();
    const askRef = useRef(ask);

    useEffect(() => {
        askRef.current = ask;
    });

    useEffect(() => {
        if (!isLeaveGuarded) return;

        let pendingConfirm = null;

        // 나가기를 누르면 true, 계속 편집하기나 딤, 기기 뒤로가기로 닫으면 false 로 끝난다
        const confirmLeave = () => {
            if (pendingConfirm !== null) return Promise.resolve(false);
            pendingConfirm = askRef.current().then(isConfirmed => {
                pendingConfirm = null;
                return isConfirmed;
            });
            return pendingConfirm;
        };

        // 이 사이트 안 다른 주소로 가는 링크를 왼쪽 버튼으로 그냥 눌렀을 때만 막는다 (새 탭, 다운로드, 다른 사이트, 같은 주소 링크는 그대로 둔다)
        // 링크(next/link)보다 먼저 받게 document 의 캡처 단계에서 듣는다. 여기서 이동을 막으면 next/link 도 옮기지 않는다
        const stopLinkLeave = (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
            if (anchor === null || (anchor.target !== '' && anchor.target !== '_self') || anchor.hasAttribute('download')) return;

            const url = new URL(anchor.href);
            const isSamePage = url.pathname === window.location.pathname && url.search === window.location.search;
            if (url.origin !== window.location.origin || isSamePage) return;
            if (exemptPath !== null && url.pathname.startsWith(exemptPath)) return;

            event.preventDefault();
            confirmLeave().then(isConfirmed => {
                if (isConfirmed) router.push(`${url.pathname}${url.search}${url.hash}`);
            });
        };

        const removeLeaveConfirm = pushLeaveConfirm(confirmLeave);
        document.addEventListener('click', stopLinkLeave, true);

        return () => {
            removeLeaveConfirm();
            document.removeEventListener('click', stopLinkLeave, true);
        };
    }, [isLeaveGuarded, router, exemptPath]);
}
