'use client';

import {useEffect, useRef, useState} from "react";

export const toastDurationMs = 2500;

// show(문구) 로 띄우고 2.5초 뒤 숨긴다. 숨기는 동안에도 글자를 그리려고 숨긴 뒤에도 문구를 남겨 둔다
export function useToast() {
    const [toast, setToast] = useState({message: '', isVisible: false});
    const timerRef = useRef(null);

    // 화면을 떠나면 남은 타이머를 지운다
    useEffect(() => () => clearTimeout(timerRef.current), []);

    const show = (message, durationMs = toastDurationMs) => {
        clearTimeout(timerRef.current);
        setToast({message, isVisible: true});
        timerRef.current = setTimeout(() => setToast(currentToast => ({...currentToast, isVisible: false})), durationMs);
    };

    return {...toast, show};
}

const singleLineClassName = 'h-[40px] rounded-[100px] whitespace-nowrap';
const multilineClassName = 'min-h-[40px] rounded-[20px] py-[10px] break-keep whitespace-pre-line';

export default function Toast({toast, className, hasCheckIcon = true, isMultiline = false}) {
    return (
        <div role="status" className={`pointer-events-none fixed inset-x-0 mx-auto flex max-w-[var(--app-max-width)] justify-center px-[20px] ${className}`}>
            <p className={`flex items-center gap-[8px] bg-[rgba(19,19,19,0.88)] px-[16px] font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] shadow-[0px_8px_16px_0px_rgba(0,0,0,0.12)] transition-[opacity,translate,visibility] duration-200 dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-primary)] dark:shadow-none ${isMultiline ? multilineClassName : singleLineClassName} ${toast.isVisible ? 'translate-y-0 opacity-100' : 'invisible translate-y-[8px] opacity-0'}`}>
                {hasCheckIcon && (
                    <span aria-hidden="true" className="flex size-[16px] flex-none items-center justify-center rounded-[16px] bg-[var(--prot-color-brand-primary)]">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                            <path d="M2.25 5.25L4.25 7.25L7.75 3.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </span>
                )}
                {toast.message}
            </p>
        </div>
    );
}
