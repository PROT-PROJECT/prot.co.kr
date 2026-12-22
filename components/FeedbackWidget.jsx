'use client'

import Script from "next/script";
import {useEffect, useState} from "react";

// 고객 피드백 핀 위젯 (어니스트패밀리 대시보드 > 고객 피드백의 프로티 사이트, 12-11)
// 대시보드에 핀을 받는 주소로 등록한 개발 서버에서만 불러온다. dev 를 main 에 합쳐 배포해도 운영 화면에는 뜨지 않는다
// 고객에게 보내는 링크는 https://app.dev.prot.co.kr/?feedback=on 이다 (열면 피드백 모드가 바로 켜진다)
const FEEDBACK_WIDGET_SRC = 'https://honest-family.github.io/feedback-pin-kit/hf-feedback.js';
const FEEDBACK_WIDGET_KEY = 'fb_nnd5pyytzuspp5kzbamrru4j';
const FEEDBACK_WIDGET_HOST = 'app.dev.prot.co.kr';
// 오른쪽 위 피드백 남기기 버튼을 대표 웹 머리줄(64px)과 앱 화면 머리줄 아래로 내린다
const FEEDBACK_WIDGET_TOP = 74;

// 상태바 높이(env(safe-area-inset-top)). 앱 화면(AppFrame)은 이만큼 내려 그려서 버튼도 같이 내린다
const readSafeAreaTop = () => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)';
    document.body.append(probe);
    const safeAreaTop = parseFloat(getComputedStyle(probe).paddingTop);
    probe.remove();
    return safeAreaTop;
};

export default function FeedbackWidget() {
    const [widget, setWidget] = useState(null);

    useEffect(() => {
        if (window.location.hostname !== FEEDBACK_WIDGET_HOST) return;
        setWidget({
            top: Math.round(FEEDBACK_WIDGET_TOP + readSafeAreaTop()),
            // 위젯은 실행될 때 주소의 feedback=on 을 읽는데, 로그인한 회원이 링크(/)를 열면 스플래쉬가 그 전에 홈으로 옮겨 주소에서 빠질 수 있다. 그래서 먼저 읽어둔다
            isInviteLink: new URLSearchParams(window.location.search).get('feedback') === 'on',
        });
    }, []);

    if (widget === null) return null;

    // 위젯이 주소에서 feedback=on 을 읽지 못해 피드백 모드가 꺼진 채 시작했으면 켠다
    const turnOnInvitedMode = () => {
        const feedback = window.HFFeedback.instance();
        if (widget.isInviteLink && !feedback.on) feedback.setMode(true);
    };

    return (
        <Script
            src={FEEDBACK_WIDGET_SRC}
            data-key={FEEDBACK_WIDGET_KEY}
            data-top={String(widget.top)}
            data-cursor-hint=""
            strategy="afterInteractive"
            onLoad={turnOnInvitedMode}
        />
    );
}
