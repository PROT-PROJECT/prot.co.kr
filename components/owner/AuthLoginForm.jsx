'use client';

import {useId, useState} from "react";
import Link from "next/link";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import AuthCheckBox from "@/components/owner/AuthCheckBox";
import AuthLinkCard from "@/components/owner/AuthLinkCard";
import {authDescriptionClassName, authInputClassName, authLabelClassName, authSubmitClassName, authTitleClassName} from "@/components/owner/authClassNames";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";

const dividerLineClassName = 'h-px min-w-0 flex-1 bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-border-default)]';

export default function AuthLoginForm() {
    const fieldId = useId();
    const {login} = useAuth('owner');
    const {register, handleSubmit, control} = useForm({defaultValues: {gymCode: '', password: '', keepLogin: false}});
    const [gymCode, password, keepLogin] = useWatch({control, name: ['gymCode', 'password', 'keepLogin']});
    const isFilled = gymCode.trim() !== '' && password !== '';

    const [isLeaving, setIsLeaving] = useState(false);

    const signInMutation = useMutation({
        mutationFn: () => ownerAuthApi.signIn({code: gymCode.trim(), password, keep_login: keepLogin ? 1 : 0}),
        onSuccess: (response) => {
            const signInData = response.data.data;

            setIsLeaving(true);
            return login(signInData.owner, signInData.token, null, {replace: true, isPersistent: keepLogin});
        },
    });

    return (
        <>
            <h1 className={authTitleClassName}>로그인</h1>
            <p className={`mt-[4px] ${authDescriptionClassName}`}>헬스장 코드로 로그인하세요.</p>

            <form onSubmit={handleSubmit(() => signInMutation.mutate())} className="mt-[23.67px]">
                <label htmlFor={`${fieldId}-code`} className={authLabelClassName}>헬스장 코드</label>
                <input id={`${fieldId}-code`} type="text" autoComplete="username" {...register('gymCode')} className={`mt-[4.33px] ${authInputClassName}`}/>

                <label htmlFor={`${fieldId}-password`} className={`mt-[11px] ${authLabelClassName}`}>비밀번호</label>
                <input id={`${fieldId}-password`} type="password" autoComplete="current-password" {...register('password')} className={`mt-[4.33px] ${authInputClassName}`}/>

                <div className="mt-[12.34px] flex items-start gap-[12px]">
                    <label className="flex min-w-0 cursor-pointer items-start gap-[6px]">
                        <input type="checkbox" {...register('keepLogin')} className="peer sr-only"/>
                        <AuthCheckBox checked={keepLogin}/>
                        <span className={`font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>로그인 상태 유지</span>
                    </label>
                    <Link href="/owner/password-reset" className={`ml-auto flex-none cursor-pointer font-bold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                        비밀번호 찾기
                    </Link>
                </div>

                <button type="submit" disabled={!isFilled || signInMutation.isPending || isLeaving} className={`mt-[21.66px] ${authSubmitClassName}`}>로그인</button>
            </form>

            <div className="mt-[21px] flex items-center">
                <span className={dividerLineClassName}/>
                <span className={`mr-[7.75px] ml-[10px] flex-none font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>또는</span>
                <span className={dividerLineClassName}/>
            </div>

            <AuthLinkCard href="/owner/sign-up" text="아직 헬스장이 등록되지 않았다면?" actionText="가입하기 →" className="mt-[13.59px]"/>
        </>
    );
}
