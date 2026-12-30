'use client';

import {useEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import NetworkErrorNotice from "@/components/app/NetworkErrorNotice";
import useGoBack from "@/hooks/useGoBack";
import useOverlayLock from "@/hooks/useOverlayLock";
import {confirmLeave} from "@/lib/util/overlayStack";
import {hasBackHistory} from "@/lib/util/utils";
import {APP_NETWORK_ERROR_EVENT, APP_NETWORK_RETRY_EVENT} from "@/lib/util/constants";

// 회원앱 화면의 회원 API, 트레이너앱 화면의 트레이너 API 가 응답 없이 실패하면(오프라인 등) 보던 화면 위에 네트워크오류 화면을 그린다. axiosInstance 가 이벤트를 보낸다
// 오프라인이면 /error/network 문서도 서버에서 받을 수 없어서, 주소를 옮기지 않고 이미 받아 둔 화면 코드로 그린다
// [다시 시도] 는 연결이 돌아왔을 때만 닫고 보던 화면의 데이터를 다시 받는다. 새로고침하지 않아서 쓰던 값이 남는다
// 기기 뒤로가기로 다른 화면으로 가도 닫는다
// homePath: 기기 뒤로가기를 눌렀을 때 돌아갈 기록이 없으면 갈 그 앱 홈 (기본은 회원앱 홈)
export default function NetworkErrorOverlay({homePath = '/home'}) {
    const [isOpen, setIsOpen] = useState(false);
    // 오프라인에서 [다시 시도] 를 눌렀는지. 아직 끊겼다고 알리고 이전 화면으로 갈 길을 준다
    const [isStillOffline, setIsStillOffline] = useState(false);
    const panelRef = useRef(null);
    const pathname = usePathname();
    const queryClient = useQueryClient();
    // 기기 뒤로가기는 이전 화면으로 간다
    const goBack = useGoBack(homePath);
    // [다시 시도] 뒤 같은 화면에서 또 실패하면(연결은 잡히지만 서버에 닿지 않는 경우) 이전 화면으로 갈 길을 준다
    const retriedAtRef = useRef(0);
    // 저장하지 않은 수정이 있는 화면은 먼저 묻는다. 묻는 창이 오류 화면 뒤에 가려지지 않게 먼저 닫는다
    const leave = async () => {
        setIsStillOffline(false);
        // 돌아갈 기록이 없는 홈은 갈 곳이 없어 팝업만 닫는다 (오류 화면은 남아 다시 시도할 수 있다)
        if (!hasBackHistory() && pathname === homePath) return;
        setIsOpen(false);
        if (await confirmLeave()) goBack();
    };

    const retry = () => {
        if (!navigator.onLine) return setIsStillOffline(true);
        setIsOpen(false);
        retriedAtRef.current = Date.now();
        window.dispatchEvent(new Event(APP_NETWORK_RETRY_EVENT));
        queryClient.refetchQueries({type: 'active'});
    };

    useOverlayLock(isOpen, panelRef, leave);

    // 팝업은 오류 화면을 올린 다음에 연다. 함께 열면 자식인 팝업이 먼저 올라 뒤로가기가 팝업을 닫지 않는다
    // 한참 뒤에 새로 끊긴 것은 처음처럼 보여 준다
    useEffect(() => {
        if (isOpen && Date.now() - retriedAtRef.current < 60_000) setIsStillOffline(true);
    }, [isOpen]);

    useEffect(() => {
        const open = () => setIsOpen(true);
        window.addEventListener(APP_NETWORK_ERROR_EVENT, open);
        return () => window.removeEventListener(APP_NETWORK_ERROR_EVENT, open);
    }, []);

    useEffect(() => {
        setIsOpen(false);
        setIsStillOffline(false);
        retriedAtRef.current = 0;
    }, [pathname]);

    if (!isOpen) return null;

    return (
        <div ref={panelRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-label="인터넷 연결이 끊겼어요" className="fixed inset-0 z-[100] mx-auto max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-fcfcfc)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none dark:bg-[var(--prot-dark-background-main)]">
            <NetworkErrorNotice homePath={homePath} onRetry={retry}/>
            <ConfirmModal
                isOpen={isStillOffline}
                onClose={() => setIsStillOffline(false)}
                title="아직 연결되지 않았어요"
                confirmLabel="확인"
                onConfirm={() => setIsStillOffline(false)}
                cancelLabel="이전 화면으로"
                onCancel={leave}
            />
        </div>
    );
}
