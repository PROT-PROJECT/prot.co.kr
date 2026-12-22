'use client';

import {useCallback, useId, useRef, useState} from "react";
import {tooltipClassName} from "@/components/app/commonClassNames";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";

// (i) 아이콘과 누르면 뜨는 설명 말풍선. 화면에 글로 늘어놓기 어려운 부연설명을 담는다 (회원앱, 트레이너앱, 대표 웹 공통)
// 앱은 마우스가 없어서 (i) 를 누르면 열고 다시 누르거나 바깥을 누르거나 Esc 를 누르면 닫는다 (useDismissOnOutside)
// 말풍선 모양은 대표 웹 대시보드 (?) 도움말과 같은 Figma PROT / Tooltip (Kind=Tooltip 1, tooltipClassName) 이다. 설명은 길 수 있어 최대 폭 안에서 줄을 바꾼다
// label: (i) 버튼의 읽기 이름, children: 말풍선 내용, align: 말풍선을 (i) 왼쪽 끝(left)에 맞출지 오른쪽 끝(right)에 맞출지, className: 바깥 여백
// maxWidthClassName: 말풍선 최대 폭. 기본 240px 은 앱 화면(390px) 기준이고, 설명이 긴 대표 웹 자리는 넓혀서 말풍선이 세로로 길어지지 않게 한다
export default function InfoTip({label, children, align = 'left', maxWidthClassName = 'max-w-[240px]', className = ''}) {
    const [isOpen, setIsOpen] = useState(false);
    const tooltipId = useId();
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const close = useCallback(() => setIsOpen(false), []);

    useDismissOnOutside(isOpen, close, wrapperRef, buttonRef);

    return (
        <span ref={wrapperRef} className={`relative inline-flex flex-none ${className}`}>
            <button ref={buttonRef} type="button" aria-label={label} aria-expanded={isOpen} aria-describedby={isOpen ? tooltipId : undefined} onClick={() => setIsOpen(open => !open)} className="flex size-[16px] cursor-pointer items-center justify-center text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <circle cx="7" cy="7" r="6.25" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M7 6.2V10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    <circle cx="7" cy="4.2" r="0.75" fill="currentColor"/>
                </svg>
            </button>
            {isOpen && (
                <span id={tooltipId} role="tooltip" className={`absolute top-[calc(100%+8px)] z-20 w-max font-medium break-keep ${maxWidthClassName} ${align === 'right' ? 'right-0' : 'left-0'} ${tooltipClassName}`}>
                    {children}
                </span>
            )}
        </span>
    );
}
