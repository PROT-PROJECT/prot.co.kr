'use client';

import {useRouter} from "next/navigation";
import BackButton from "@/components/app/BackButton";
import usePendingSocialProvider from "@/hooks/usePendingSocialProvider";
import {AUTH_GUARDS} from "@/lib/util/constants";
import {clearPendingLink} from "@/lib/util/socialLink";
import {SOCIAL_PROVIDERS} from "@/lib/util/socialLogin";

// 카카오, Apple 계정을 번호 로그인 뒤에 잇는 흐름(lib/util/socialLink)의 트레이너앱 화면 조각

// 로그인 첫 화면에서 번호 로그인을 새로 시작하면 남은 연결을 버린다. 앞사람의 간편 로그인이 다른 계정에 붙지 않게 한다
export function TrainerLandingReset({children}) {
    return <div onClickCapture={() => clearPendingLink('trainer')}>{children}</div>;
}

// 연결을 기다리는 동안의 기록에는 카카오, Apple 페이지가 있어, 뒤로가기는 로그인 첫 화면으로 간다
export function TrainerSignInBackButton() {
    const router = useRouter();
    const provider = usePendingSocialProvider('trainer');
    const {loginPath} = AUTH_GUARDS.trainer;

    return <BackButton fallbackHref={loginPath} onBack={provider === null ? null : () => router.replace(`${loginPath}${window.location.search}`)}/>;
}

export function TrainerSocialLinkNotice() {
    const provider = usePendingSocialProvider('trainer');
    if (provider === null) return null;

    return <p className="mt-[20px] font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">{SOCIAL_PROVIDERS[provider].name} 로그인은 처음 한 번만 휴대폰 번호를 확인해요.</p>;
}
