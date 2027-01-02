'use client';

import {useEffect, useState} from "react";
import {usePathname} from "next/navigation";
import ConfirmModal from "@/components/app/ConfirmModal";
import {NoticeModal} from "@/components/app/ExceptionModals";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import {policyLinkButtonClassName} from "@/components/app/commonClassNames";
import {APP_ALERT_EVENT, APP_CONFIRM_EVENT} from "@/lib/util/dialog";

const closeTransitionMs = 300;

const emptyAlert = {title: '', description: null};
const emptyConfirm = {title: '', description: null, confirmLabel: '', cancelLabel: '', isDestructive: false, policy: null};

// 차례로 띄우는 모달의 대기열. 맨 앞 항목(firstItem)을 띄운다
// 닫으면 열림만 끄고 닫는 전환이 끝난 뒤 항목을 뺀다. 닫히는 동안 내용이 비지 않고, 다음 항목은 바로 바뀌지 않고 다시 서서히 열린다
function useModalQueue() {
    const [items, setItems] = useState([]);
    // 닫는 중인 항목. 닫는 전환이 끝나면 items 와 함께 뺀다
    const [closingItems, setClosingItems] = useState([]);
    const firstItem = items.length > 0 ? items[0] : null;

    // isDuplicate: 이미 있는 항목과 같은지 (같은 것이 있으면 넣지 않는다)
    const add = (item, isDuplicate = () => false) => setItems(currentItems => (currentItems.some(isDuplicate) ? currentItems : [...currentItems, item]));

    const close = (itemsToClose) => {
        setClosingItems(currentItems => [...currentItems, ...itemsToClose]);
        setTimeout(() => {
            setItems(currentItems => currentItems.filter(item => !itemsToClose.includes(item)));
            setClosingItems(currentItems => currentItems.filter(item => !itemsToClose.includes(item)));
        }, closeTransitionMs);
    };

    return {items, firstItem, isOpen: firstItem !== null && !closingItems.includes(firstItem), add, close};
}

// 대표 웹 시안의 창 안 회색 요약 칸
export const detailBox = detail => detail && (
    <p className="w-full rounded-[14px] bg-[var(--prot-color-supporting-fafbfd)] px-[14px] py-[10px] break-keep whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]">{detail}</p>
);

export default function DialogHost() {
    const alertQueue = useModalQueue();
    const confirmQueue = useModalQueue();
    const pathname = usePathname();
    const isMemberApp = !/^\/(trainer|owner|admin)(\/|$)/.test(pathname);
    const [policyOpenedConfirm, setPolicyOpenedConfirm] = useState(null);

    useEffect(() => {
        const receiveAlert = (event) => {
            event.preventDefault();
            const {title, description, buttonLabel, detail, isCentered, onClose} = event.detail;
            alertQueue.add({title, description, buttonLabel, detail, isCentered, onClose}, queuedAlert => queuedAlert.title === title && queuedAlert.description === description);
        };
        const receiveConfirm = (event) => {
            event.preventDefault();
            confirmQueue.add(event.detail);
        };

        window.addEventListener(APP_ALERT_EVENT, receiveAlert);
        window.addEventListener(APP_CONFIRM_EVENT, receiveConfirm);
        return () => {
            window.removeEventListener(APP_ALERT_EVENT, receiveAlert);
            window.removeEventListener(APP_CONFIRM_EVENT, receiveConfirm);
        };
        // add 는 setState 만 부르므로 처음 등록한 것을 계속 써도 된다
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 화면을 옮기면 떠 있거나 기다리는 확인에 모두 닫기로 답한다 (이미 답한 확인에 다시 답해도 바뀌지 않는다)
    useEffect(() => {
        if (confirmQueue.items.length === 0) return;
        confirmQueue.items.forEach(confirm => confirm.resolve(null));
        confirmQueue.close(confirmQueue.items);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    // 버튼을 눌러 닫았는지(true) ESC, 바깥 클릭인지 알려 준다
    const closeAlert = (isPressed = false) => {
        if (!alertQueue.isOpen) return;
        alertQueue.firstItem.onClose?.(isPressed);
        alertQueue.close([alertQueue.firstItem]);
    };

    const answerConfirm = (isConfirmed) => {
        if (!confirmQueue.isOpen) return;
        confirmQueue.firstItem.resolve(isConfirmed);
        confirmQueue.close([confirmQueue.firstItem]);
    };

    const shownAlert = alertQueue.firstItem ?? emptyAlert;
    const shownConfirm = confirmQueue.firstItem ?? emptyConfirm;
    const isPolicyOpen = confirmQueue.isOpen && policyOpenedConfirm === confirmQueue.firstItem;

    return (
        <>
            {pathname.startsWith('/owner') && !shownAlert.isCentered ? (
                <ConfirmModal isOpen={alertQueue.isOpen} onClose={() => closeAlert()} title={shownAlert.title} description={shownAlert.description} confirmLabel={shownAlert.buttonLabel ?? '확인'} onConfirm={() => closeAlert(true)} cancelLabel={null}>{detailBox(shownAlert.detail)}</ConfirmModal>
            ) : (
                <NoticeModal isOpen={alertQueue.isOpen} onClose={() => closeAlert()} title={shownAlert.title} description={shownAlert.description} buttonLabel={shownAlert.buttonLabel} onConfirm={() => closeAlert(true)}/>
            )}
            {/* 가운데 정렬에 버튼 하나인 창 (대표 웹 Figma 97 저장 실패) */}
            <NoticeModal isOpen={confirmQueue.isOpen && !!shownConfirm.isCentered} onClose={() => answerConfirm(null)} title={shownConfirm.title} description={shownConfirm.description} buttonLabel={shownConfirm.confirmLabel} onConfirm={() => answerConfirm(true)}/>
            <ConfirmModal
                isOpen={confirmQueue.isOpen && !shownConfirm.isCentered}
                onClose={() => answerConfirm(null)}
                title={shownConfirm.title}
                description={shownConfirm.description}
                confirmLabel={shownConfirm.confirmLabel}
                onConfirm={() => answerConfirm(true)}
                cancelLabel={shownConfirm.cancelLabel}
                onCancel={() => answerConfirm(false)}
                // 회원앱 확인창 시안은 아이콘 없이 가운데 정렬이다. 회원앱과 대표 웹 시안은 지우기·취소도 확인 버튼이 오른쪽이고, 트레이너앱, 관리자는 그대로 둔다
                isDestructive={!isMemberApp && !pathname.startsWith('/owner') && shownConfirm.isDestructive}
                isPlain={isMemberApp}
            >
                {detailBox(shownConfirm.detail)}
                {shownConfirm.policy !== null && (
                    <button type="button" aria-haspopup="dialog" onClick={() => setPolicyOpenedConfirm(confirmQueue.firstItem)} className={policyLinkButtonClassName}>{shownConfirm.policy.label} 보기</button>
                )}
            </ConfirmModal>
            {isPolicyOpen && <PolicyOverlay Policy={shownConfirm.policy.Policy} label={shownConfirm.policy.label} onClose={() => setPolicyOpenedConfirm(null)}/>}
        </>
    );
}
