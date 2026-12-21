'use client';

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {showConfirm} from "@/lib/util/dialog";
import {pushLeaveConfirm} from "@/lib/util/overlayStack";

export default function useLeaveConfirm(isLeaveGuarded) {
    const router = useRouter();

    useEffect(() => {
        if (!isLeaveGuarded) return;

        let pendingConfirm = null;

        const confirmLeave = () => {
            pendingConfirm ??= showConfirm({
                title: '저장하지 않고 나갈까요?',
                description: '편집한 내용은 저장되지 않아요.',
                confirmLabel: '나가기',
                cancelLabel: '계속 편집하기',
                isDestructive: true,
            }).then(isConfirmed => {
                pendingConfirm = null;
                return isConfirmed;
            });
            return pendingConfirm;
        };

        const stopLinkLeave = (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
            if (anchor === null || (anchor.target !== '' && anchor.target !== '_self') || anchor.hasAttribute('download')) return;

            const url = new URL(anchor.href);
            const isSamePage = url.pathname === window.location.pathname && url.search === window.location.search;
            if (url.origin !== window.location.origin || isSamePage) return;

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
    }, [isLeaveGuarded, router]);
}
