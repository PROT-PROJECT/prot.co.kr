'use client';

import {useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import Link from "next/link";
import Img from "@/components/Img";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import PasswordInput from "@/components/app/PasswordInput";
import {extractNumber, limitString} from "@/lib/util/utils";

export const adminAuthInputClassName = `block h-[46px] w-full rounded-[12px] border px-[16px] text-[length:var(--prot-bodysmall-fontsize)] outline-none read-only:opacity-70 ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
export const adminAuthLabelClassName = `block text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold ${primaryTextClassName}`;
export const adminAuthButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[12px] border text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold whitespace-nowrap disabled:cursor-default';
export const adminAuthPrimaryButtonClassName = `${adminAuthButtonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const smallTextClassName = `text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`;

// 본사 로그인 (Figma 본사 / 관리자 로그인). 비밀번호 재설정 창도 이 화면 위에 뜬다
// 로그인: POST /api/admin/login (email, password, code). 2단계 인증을 등록한 계정이면 two_factor_required 가 와서 코드 칸을 띄운다. 로그인 전에 보던 화면이나 첫 메뉴로 기록을 바꿔(replace) 간다 (useAuth.login)
export default function AdminLoginScreen() {
    const fieldId = useId();
    const {login} = useAuth('admin');
    const {register, handleSubmit, control} = useForm({defaultValues: {email: '', password: ''}});
    const [email, password] = useWatch({control, name: ['email', 'password']});
    const [isLeaving, setIsLeaving] = useState(false);
    const [code, setCode] = useState('');
    // 코드가 필요하다고 답을 받은 이메일. 다른 이메일로 바꾸면 코드 칸이 사라진다
    const [codeEmail, setCodeEmail] = useState(null);
    const needsCode = codeEmail !== null && codeEmail === email.trim();

    const loginMutation = useMutation({
        mutationFn: () => adminAuthApi.login({email: email.trim(), password, ...(needsCode && {code})}),
        onSuccess: (response) => {
            const {token, admin, two_factor_required: isCodeRequired} = response.data.data;

            if (isCodeRequired) {
                setCode('');
                setCodeEmail(email.trim());
                return;
            }

            setIsLeaving(true);
            return login(admin, token, null, {replace: true});
        },
    });

    return (
        <div className="flex min-h-screen flex-col bg-[var(--prot-color-supporting-f6f6f6)] px-[24px] dark:bg-[var(--prot-dark-background-main)] min-[900px]:px-[56px]">
            <div className="flex flex-none items-center gap-[10px] pt-[55px]">
                <Img className="h-[41px] w-[40px] flex-none" src="/images/owner-nav/logo.svg" width={40} height={41} alt="" priority/>
                <p className={`text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>
                    <span className="font-extrabold">PROT</span> <span className={`font-semibold ${secondaryTextClassName}`}>본사</span>
                </p>
            </div>

            <div className="flex flex-1 flex-wrap items-center justify-between gap-[48px] py-[48px] min-[1200px]:pr-[175px]">
                <div className="min-[900px]:mb-[69px]">
                    <p className={`text-[40px] leading-[48px] font-bold tracking-[-0.015em] ${primaryTextClassName}`}>본사 운영을<br/>한 곳에서 관리하세요.</p>
                    <p className={`mt-[40px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${secondaryTextClassName}`}>프로티 본사 담당자 전용입니다.<br/>지점 대표는 헬스장 코드로 로그인해 주세요.</p>
                </div>

                <div className="w-full max-w-[420px] min-[900px]:mt-[22px]">
                    <h1 className={`text-[32px] leading-[40px] font-bold tracking-[-0.015em] ${primaryTextClassName}`}>본사 로그인</h1>
                    <p className={`mt-[14px] ${smallTextClassName}`}>본사에서 발급한 업무 계정으로 로그인하세요.</p>

                    <form onSubmit={handleSubmit(() => loginMutation.mutate())} className="mt-[46px]">
                        <label htmlFor={`${fieldId}-email`} className={adminAuthLabelClassName}>업무 이메일</label>
                        <input id={`${fieldId}-email`} type="email" autoComplete="username" placeholder="admin@example.com" {...register('email', {onChange: () => setCode('')})} className={`mt-[8px] ${adminAuthInputClassName}`}/>

                        <label htmlFor={`${fieldId}-password`} className={`mt-[30px] ${adminAuthLabelClassName}`}>비밀번호</label>
                        <PasswordInput id={`${fieldId}-password`} autoComplete="current-password" {...register('password')} wrapperClassName="mt-[8px]" className={adminAuthInputClassName}/>

                        {needsCode && (
                            <>
                                <label htmlFor={`${fieldId}-code`} className={`mt-[30px] ${adminAuthLabelClassName}`}>인증 앱의 6자리 코드</label>
                                <input id={`${fieldId}-code`} inputMode="numeric" autoComplete="one-time-code" autoFocus value={code} onChange={event => setCode(limitString(extractNumber(event.target.value), 6))} className={`mt-[8px] ${adminAuthInputClassName}`}/>
                            </>
                        )}

                        <button type="submit" disabled={(needsCode && code.length !== 6) || email.trim() === '' || password === '' || loginMutation.isPending || isLeaving} className={`mt-[54px] h-[50px] w-full ${adminAuthPrimaryButtonClassName}`}>로그인</button>
                    </form>

                    <Link href="/admin/login/password-reset" className={`mt-[37px] block text-center font-semibold ${smallTextClassName}`}>비밀번호 재설정</Link>
                    <div className={`mt-[36px] border-t pt-[29px] text-center ${borderColorClassName}`}>
                        <Link href="/owner/login" className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold text-[#c52f25] dark:text-[#ff8075]">헬스장 대표 로그인</Link>
                    </div>
                </div>
            </div>

            <p className={`flex-none pb-[55px] ${smallTextClassName}`}>© 2027 PROT Inc.</p>
        </div>
    );
}
