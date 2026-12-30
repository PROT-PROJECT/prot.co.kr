'use client';

import {useSyncExternalStore} from "react";
import {LAST_PROVIDER_KEY, SOCIAL_PROVIDERS, startSocialLogin} from "@/lib/util/socialLogin";

// 첫 화면의 Apple, 카카오 버튼. Figma 회원 / 로그인 / iPhone 프레임 (휴대폰 번호로 시작하기 위)
const buttons = [
    {
        provider: 'apple', label: 'Apple로 로그인', className: 'bg-black text-white dark:bg-white dark:text-black',
        icon: <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.9-.9-3.1-.8c-1.6 0-3 .9-3.8 2.4-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2c.9-1.3 1.2-2.5 1.2-2.6-.1 0-2.3-.9-2.3-4zM14.1 5.9c.6-.8 1.1-1.8.9-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1.1.1 2.2-.5 2.8-1.3z"/>,
    },
    {
        provider: 'kakao', label: 'Kakao로 시작하기', className: 'bg-[#FEE500] text-[#191919]',
        icon: <path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6L5.7 21l4.2-2.8c.7.1 1.4.2 2.1.2 5.5 0 10-3.4 10-7.6S17.5 3 12 3z"/>,
    },
];

const subscribe = () => () => {};

// 저장소는 브라우저에서만 읽을 수 있어 서버 렌더에서는 표시하지 않는다
const useLastProvider = () => useSyncExternalStore(subscribe, () => localStorage.getItem(LAST_PROVIDER_KEY), () => null);

// 트레이너 로그인 시안의 검은 말풍선 (왼쪽 꼬리)
const darkBadgeClassName = 'absolute right-[10px] rounded-[100px] bg-[#141414] px-[10px] py-[4px] font-semibold text-[12px] leading-[16px] text-white before:absolute before:top-1/2 before:right-full before:-translate-y-1/2 before:border-y-[4px] before:border-r-[6px] before:border-y-transparent before:border-r-[#141414]';

// 휴대폰 번호 버튼의 '최근 로그인'
export function LastPhoneLoginBadge() {
    return useLastProvider() === 'phone' ? <span className={darkBadgeClassName}>최근 로그인</span> : null;
}

// trainer: 트레이너앱 첫 화면
export default function SocialLoginButtons({trainer = false}) {
    const lastProvider = useLastProvider();

    return buttons.filter(({provider}) => SOCIAL_PROVIDERS[provider].clientId).map(({provider, label, className, icon}) => (
        <button key={provider} type="button" onClick={() => startSocialLogin(provider, {trainer})} className={`relative flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[100px] font-semibold text-[14px] leading-[20px] ${className}`}>
            <svg className="absolute left-[20px]" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icon}</svg>
            {label}
            {lastProvider === provider && (trainer
                ? <span className={darkBadgeClassName}>최근 로그인</span>
                : <span className="absolute right-[10px] rounded-[100px] bg-white px-[10px] py-[4px] text-[12px] leading-[16px] text-[#191919] shadow-[0px_1px_3px_rgba(0,0,0,0.2)]">최근 로그인</span>)}
        </button>
    ));
}
