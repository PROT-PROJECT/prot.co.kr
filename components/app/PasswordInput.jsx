'use client';

import {useState} from "react";

// 비밀번호 입력칸과 오른쪽의 보기 버튼 (대표 웹, 관리자 웹). register() 가 주는 값을 비롯한 속성은 input 이 그대로 받는다
// wrapperClassName: 바깥 여백. 입력칸 모양(className)과 나눠야 버튼이 입력칸 가운데에 놓인다
// buttonLabel: 보기 버튼 이름. 한 화면에 칸이 둘이면 칸마다 다르게 준다. 닫아도 그려 둔 채인 창에서는 key 를 바꿔 가린 상태로 되돌린다
export default function PasswordInput({className = '', wrapperClassName = '', buttonLabel = '비밀번호 보기', ...props}) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <span className={`relative block ${wrapperClassName}`}>
            <input {...props} type={isVisible ? 'text' : 'password'} autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{paddingRight: 46}} className={`block ${className} [&::-ms-reveal]:hidden`}/>
            <button type="button" aria-label={buttonLabel} aria-pressed={isVisible} onClick={() => setIsVisible(visible => !visible)} className="absolute top-1/2 right-[4px] flex size-[40px] -translate-y-1/2 cursor-pointer items-center justify-center text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1.5 9s3-5.25 7.5-5.25S16.5 9 16.5 9s-3 5.25-7.5 5.25S1.5 9 1.5 9Z"/>
                    <circle cx="9" cy="9" r="2.25"/>
                    {!isVisible && <path d="M3 15 15 3"/>}
                </svg>
            </button>
        </span>
    );
}
