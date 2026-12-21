'use client';

import {useController} from "react-hook-form";
import {verificationCodeLength} from "@/hooks/useContactVerification";
import {extractNumber, formatRemainingTime, limitString} from "@/lib/util/utils";
import {fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

const pillClassName = 'flex flex-none items-center justify-center rounded-[6px] bg-[var(--prot-color-brand-primary)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

export default function VerificationCodeField({id, control, name, remainingSeconds, isVerified, onResend, isResending, className = ''}) {
    const {field} = useController({control, name});

    return (
        <div className={className}>
            <label htmlFor={id} className={fieldLabelClassName}>인증 번호</label>
            <div className={`mt-[8.01px] h-[56px] gap-[10px] px-[16px] ${inputBoxClassName}`}>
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
