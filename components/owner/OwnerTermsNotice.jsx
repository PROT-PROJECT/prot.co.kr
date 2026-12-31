'use client';

import {useEffect, useRef} from "react";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useOwnerTermsPending from "@/hooks/useOwnerTermsPending";
import {showConfirm} from "@/lib/util/dialog";

// 약관 개정 안내 (Figma 2186-61036). 다시 동의할 문서가 있으면 탭을 연 동안 대표마다 한 번 알리고, 동의는 계정 관리에서 받는다
// 시안의 '변경 전후 보기'는 지난 본문이 남아 있지 않아 없다
const SEEN_KEY = 'prot_owner_terms_notice';

export default function OwnerTermsNotice() {
    const router = useRouter();
    const {user} = useAuth('owner');
    const {data: pending} = useOwnerTermsPending();
    const shownRef = useRef(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!pending?.length || !user?.id) return;
        const key = `${SEEN_KEY}:${user.id}:${pending.map(item => item.current_version).join(',')}`;
        if (shownRef.current === key || sessionStorage.getItem(key)) return;
        shownRef.current = key;

        const show = () => {
            const path = window.location.pathname;
            showConfirm({
                title: '약관 개정 안내',
                description: pending.map(item => `${item.current_version.replaceAll('-', '.')} 시행 · ${item.label}`).join('\n'),
                confirmLabel: '확인',
            }).then(answer => {
                // 화면이 옮겨 가며 창이 닫힌 때는(null) 옮겨 간 대표 화면에서 다시 알린다
                if (answer === null && window.location.pathname !== path) {
                    if (mountedRef.current) show();
                    return;
                }
                sessionStorage.setItem(key, '1');
                if (answer) router.push('/owner/settings/account');
            });
        };
        show();
    }, [pending, user?.id, router]);

    return null;
}
