'use client';

import {useController} from "react-hook-form";
import {verificationCodeLength} from "@/hooks/useContactVerification";
import {extractNumber, formatRemainingTime, limitString} from "@/lib/util/utils";
import {fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

// 인증번호 라벨과 입력칸, 오른쪽 빨간 알약. 로그인(1:4790)과 회원가입(1:3717)에서 인증번호를 보낸 뒤 휴대폰 번호 칸 아래에 나온다 (트레이너앱 로그인과 가입도 같이 쓴다)
// Figma 인증번호 상태 조각 기준: 유효시간 진행(1:3821)은 알약에 남은 시간 '2:59', 재발송 가능(1:3811)은 알약이 [재발송] 이다. 남은 시간이 있는 동안에는 재발송 버튼이 없다
// 트레이너앱 헬스장 코드 칸(CodeInputGroup)은 5칸 영문, 숫자 코드라 6자리 숫자 인증번호에는 쓰지 않는다
// 값은 숫자만 6자리까지 들어간다 (verificationCodeLength)
// 확인을 마친 뒤에도 칸을 남겨 재발송으로 다시 받을 수 있게 한다 (가입, 로그인이 인증 만료로 거절될 때). 확인한 번호는 고칠 일이 없어 읽기 전용으로 두고 남은 시간 대신 [재발송] 을 보인다
// control, name: react-hook-form 값, remainingSeconds: 남은 시간(초), isVerified: 확인을 마쳤는지, onResend: 재발송을 눌렀을 때, isResending: 재발송 요청 중인지, className: 바깥 여백

// 빨간 알약 (Figma span: 바탕 brand primary, 모서리 6, 여백 3/8, BodySmall Bold 흰 글자, 다크는 다크 바탕색 글자)
const pillClassName = 'flex flex-none items-center justify-center rounded-[6px] bg-[var(--prot-color-brand-primary)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

export default function VerificationCodeField({id, control, name, remainingSeconds, isVerified, onResend, isResending, className = ''}) {
    const {field} = useController({control, name});

    return (
        <div className={className}>
            <label htmlFor={id} className={fieldLabelClassName}>인증 번호</label>
            <div className={`mt-[8.01px] h-[56px] gap-[10px] px-[16px] ${inputBoxClassName}`}>
                {/* 인증번호를 보낸 직후 나타나는 칸이라 바로 입력할 수 있게 초점을 둔다 */}
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={verificationCodeLength}
                    readOnly={isVerified}
                    value={field.value}
                    onChange={event => field.onChange(limitString(extractNumber(event.target.value), verificationCodeLength))}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    className={inputClassName}
                />
                {!isVerified && remainingSeconds > 0 ? (
                    <span className={`tabular-nums ${pillClassName}`}>{formatRemainingTime(remainingSeconds)}</span>
                ) : (
                    <button type="button" onClick={onResend} disabled={isResending} className={`relative cursor-pointer disabled:cursor-default before:absolute before:-inset-y-[9px] before:-left-[4px] before:-right-[9px] ${pillClassName}`}>
                        재발송
                    </button>
                )}
            </div>
        </div>
    );
}
