'use client';

import {useId, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import AuthPasswordFields from "@/components/owner/AuthPasswordFields";
import {authInputClassName, authLabelClassName, authSignUpTitleClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {cardClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import Regex from "@/lib/util/regex";

// 관리자 비밀번호 찾기. 이메일로 인증번호를 받고, 인증번호와 새 비밀번호를 함께 보낸다. 모양은 관리자 로그인과 같다
export default function Page() {
    const fieldId = useId();
    const router = useRouter();
    const {register, handleSubmit, control} = useForm({defaultValues: {email: '', code: '', password: '', passwordConfirm: ''}});
    const [email, code, password, passwordConfirm] = useWatch({control, name: ['email', 'code', 'password', 'passwordConfirm']});
    const [isSent, setIsSent] = useState(false);

    const sendMutation = useMutation({
        mutationFn: () => adminAuthApi.sendPasswordResetCode({email: email.trim()}),
        onSuccess: () => setIsSent(true),
    });
    const resetMutation = useMutation({
        mutationFn: () => adminAuthApi.resetPassword({email: email.trim(), code: code.trim(), password, password_confirmation: passwordConfirm}),
        onSuccess: () => router.replace('/admin/login'),
    });
    const canReset = isSent && code.trim().length === 6 && Regex.PASSWORD.test(password) && password === passwordConfirm;

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--prot-color-supporting-f5f4f4)] px-[24px] py-[48px] dark:bg-[var(--prot-dark-background-main)]">
            <div className={`w-full max-w-[420px] px-[32px] pt-[32px] pb-[36px] ${cardClassName}`}>
                <h1 className={authSignUpTitleClassName}>비밀번호 찾기</h1>

                <form onSubmit={handleSubmit(() => (isSent ? resetMutation : sendMutation).mutate())} className="mt-[20px]">
                    <label htmlFor={`${fieldId}-email`} className={authLabelClassName}>이메일</label>
                    <input id={`${fieldId}-email`} type="email" autoComplete="username" readOnly={isSent} {...register('email')} className={`mt-[4.33px] ${authInputClassName}`}/>

                    {isSent && (
                        <>
                            <p className={`mt-[6px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>등록된 관리자 이메일이면 인증번호를 보냈어요. 10분 안에 입력해 주세요.</p>
                            <label htmlFor={`${fieldId}-code`} className={`mt-[11px] ${authLabelClassName}`}>인증번호</label>
                            <input id={`${fieldId}-code`} inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...register('code')} className={`mt-[4.33px] ${authInputClassName}`}/>
                            <AuthPasswordFields register={register} control={control} label="새 비밀번호"/>
                        </>
                    )}

                    <button type="submit" disabled={isSent ? !canReset || resetMutation.isPending : email.trim() === '' || sendMutation.isPending} className={`mt-[24px] ${authSubmitClassName}`}>{isSent ? '비밀번호 바꾸기' : '인증번호 받기'}</button>
                </form>

                {isSent && (
                    <button type="button" onClick={() => setIsSent(false)} className={`mt-[14px] block w-full cursor-pointer text-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>인증번호 다시 받기</button>
                )}

                <Link href="/admin/login" className={`mt-[14px] block text-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>로그인으로 돌아가기</Link>
            </div>
        </div>
    );
}
