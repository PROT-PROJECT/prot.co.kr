'use client';

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import useOwnerTermsPending from "@/hooks/useOwnerTermsPending";
import {showConfirm} from "@/lib/util/dialog";

// 약관 개정 안내 (Figma 2186-61036). 다시 동의할 문서가 있으면 탭을 연 동안 한 번 알리고, 동의는 계정 관리에서 받는다
// 시안의 '변경 전후 보기'는 지난 본문이 남아 있지 않아 없다
const SEEN_KEY = 'prot_owner_terms_notice';

export default function OwnerTermsNotice() {
    const router = useRouter();
    const {data: pending} = useOwnerTermsPending();

    useEffect(() => {
        if (!pending?.length || sessionStorage.getItem(SEEN_KEY)) return;
        sessionStorage.setItem(SEEN_KEY, '1');
        showConfirm({
            title: '약관 개정 안내',
            description: pending.map(item => `${item.current_version.replaceAll('-', '.')} 시행 · ${item.label}`).join('\n'),
            confirmLabel: '확인',
        }).then(isConfirmed => {
            if (isConfirmed) router.push('/owner/settings/account');
        });
    }, [pending, router]);

    return null;
}
