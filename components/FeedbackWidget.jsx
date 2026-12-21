'use client'

import Script from "next/script";
import {useEffect, useState} from "react";

const FEEDBACK_WIDGET_SRC = 'https://honest-family.github.io/feedback-pin-kit/hf-feedback.js';
const FEEDBACK_WIDGET_KEY = 'fb_nnd5pyytzuspp5kzbamrru4j';
const FEEDBACK_WIDGET_HOST = 'app.dev.prot.co.kr';
const FEEDBACK_WIDGET_TOP = 74;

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
            isInviteLink: new URLSearchParams(window.location.search).get('feedback') === 'on',
        });
    }, []);

    if (widget === null) return null;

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
