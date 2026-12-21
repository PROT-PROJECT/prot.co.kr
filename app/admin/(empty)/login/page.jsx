'use client';

import {useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import Img from "@/components/Img";
import {authInputClassName, authLabelClassName, authSignUpTitleClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";

export default function Page() {
    const fieldId = useId();
    const {login} = useAuth('admin');
    const {register, handleSubmit, control} = useForm({defaultValues: {email: '', password: ''}});
    const [email, password] = useWatch({control, name: ['email', 'password']});
    const isFilled = email.trim() !== '' && password !== '';

    const [isLeaving, setIsLeaving] = useState(false);

    const loginMutation = useMutation({
        mutationFn: () => adminAuthApi.login({email: email.trim(), password}),
        onSuccess: (response) => {
            const {token, admin} = response.data.data;

            setIsLeaving(true);
            return login(admin, token, null, {replace: true});
        },
    });

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--prot-color-supporting-f5f4f4)] px-[24px] py-[48px] dark:bg-[var(--prot-dark-background-main)]">
            <div className={`w-full max-w-[420px] px-[32px] pt-[32px] pb-[36px] ${cardClassName}`}>
                <div className="flex items-start">
                    <Img className="h-[36.923px] w-[36px] flex-none" src="/images/owner-nav/logo.svg" width={36} height={37} alt="PROT"/>
                    <p className="mt-[5.57px] ml-[8px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                        <span className={`font-extrabold ${primaryTextClassName}`}>PROT</span>
                        <span className={`font-semibold ${secondaryTextClassName}`}>관리자</span>
                    </p>
                </div>

                <h1 className={`mt-[28px] ${authSignUpTitleClassName}`}>로그인</h1>

                <form onSubmit={handleSubmit(() => loginMutation.mutate())} className="mt-[20px]">
                    <label htmlFor={`${fieldId}-email`} className={authLabelClassName}>이메일</label>
                    <input id={`${fieldId}-email`} type="email" autoComplete="username" {...register('email')} className={`mt-[4.33px] ${authInputClassName}`}/>

                    <label htmlFor={`${fieldId}-password`} className={`mt-[11px] ${authLabelClassName}`}>비밀번호</label>
                    <input id={`${fieldId}-password`} type="password" autoComplete="current-password" {...register('password')} className={`mt-[4.33px] ${authInputClassName}`}/>

                    <button type="submit" disabled={!isFilled || loginMutation.isPending || isLeaving} className={`mt-[24px] ${authSubmitClassName}`}>로그인</button>
                </form>
            </div>
        </div>
    );
}
