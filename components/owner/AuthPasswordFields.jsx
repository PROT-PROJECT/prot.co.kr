'use client';

import {useId} from "react";
import {useWatch} from "react-hook-form";
import {authErrorClassName, authHintClassName, authInputClassName, authInvalidInputClassName, authLabelClassName} from "@/components/owner/authClassNames";
import Regex from "@/lib/util/regex";

export default function AuthPasswordFields({register, control, label}) {
    const fieldId = useId();
    const [password, passwordConfirm] = useWatch({control, name: ['password', 'passwordConfirm']});
    const isPasswordInvalid = password !== '' && !Regex.PASSWORD.test(password);
    const isMismatched = passwordConfirm !== '' && passwordConfirm !== password;

    return (
        <>
            <label htmlFor={`${fieldId}-password`} className={`mt-[11px] ${authLabelClassName}`}>{label}</label>
            <input
                id={`${fieldId}-password`}
                type="password"
                autoComplete="new-password"
                aria-invalid={isPasswordInvalid}
                aria-describedby={`${fieldId}-rule`}
                {...register('password')}
                className={`mt-[4.33px] ${isPasswordInvalid ? authInvalidInputClassName : authInputClassName}`}
            />
            <p id={`${fieldId}-rule`} className={`mt-[2px] ${isPasswordInvalid ? authErrorClassName : authHintClassName}`}>영문 대소문자, 숫자, 특수문자 중 3가지를 섞어 8~16자로 입력해 주세요.</p>

            <label htmlFor={`${fieldId}-confirm`} className={`mt-[8.34px] ${authLabelClassName}`}>{`${label} 확인`}</label>
            <input
                id={`${fieldId}-confirm`}
                type="password"
                autoComplete="new-password"
                aria-invalid={isMismatched}
                aria-describedby={`${fieldId}-mismatch`}
                {...register('passwordConfirm')}
                className={`mt-[4.33px] ${isMismatched ? authInvalidInputClassName : authInputClassName}`}
            />
            <p id={`${fieldId}-mismatch`} aria-live="polite" className={`mt-[2px] min-h-[var(--prot-bodysmall-lineheight)] ${authErrorClassName}`}>
                {isMismatched && '비밀번호가 일치하지 않아요.'}
            </p>
        </>
    );
}
