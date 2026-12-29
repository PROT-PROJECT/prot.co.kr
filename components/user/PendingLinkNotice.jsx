'use client';

import usePendingSocialProvider from "@/hooks/usePendingSocialProvider";
import {SOCIAL_PROVIDERS} from "@/lib/util/socialLogin";

// 회원앱 첫 화면: 약관 동의 화면의 '이미 쓰던 계정이 있어요' 로 온 회원에게 다음 할 일을 알린다. 시안이 없는 예비 문구다
export default function PendingLinkNotice() {
    const provider = usePendingSocialProvider('api');
    if (provider === null) return null;

    return <p className="text-center font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">쓰던 방법으로 로그인하면 {SOCIAL_PROVIDERS[provider].name}도 같은 계정에 연결돼요</p>;
}
