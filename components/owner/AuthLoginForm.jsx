'use client';

import {useRouter} from "next/navigation";
import {isRejectedWith} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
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
import PasswordInput from "@/components/app/PasswordInput";

// 대표 웹 로그인 입력 묶음. Figma 로그인 · 헬스장 코드(1:14414, 다크 31:32217) 오른쪽
// 입력칸 초기값: Figma 의 SF-7K2P, 비밀번호, 로그인 상태 유지 체크는 입력 예시라 비워 두고 시작한다
//   로그인 상태 유지의 체크 표시는 AuthCheckBox 가 그린다 (꺼진 모습은 공지 작성 체크박스 테두리 색)
// 로그인은 헬스장 코드와 비밀번호를 다 채우기 전에 누를 수 없다 (퍼블리싱 결정 공통 제출 버튼)
// 로그인: POST /api/owner/sign-in (code, password, keep_login. 01). 로그인 상태 유지를 끄면 서버가 1일 토큰을 주고, 토큰을 브라우저를 닫으면 사라지는 쿠키에 둔다
//   들어온 지점이 지금 센터가 되고, 로그인 전에 보던 화면이나 대시보드로 기록을 바꿔(replace) 간다 (useAuth.login). 코드나 비밀번호가 틀리거나 5회 틀려 잠기면 서버 문구를 axiosInstance 가 알림으로 띄운다
// Figma 비밀번호 찾기는 글자 오른쪽 끝이 입력칸보다 6.29px 밖에 있다. 입력칸 오른쪽 끝에 맞췄다

const SIGN_IN_FAILED_MESSAGE = '헬스장 코드 또는 비밀번호가 맞지 않습니다.';

const dividerLineClassName = 'h-px min-w-0 flex-1 bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-border-default)]';

export default function AuthLoginForm() {
    const fieldId = useId();
    const {login} = useAuth('owner');
    const router = useRouter();
    const {register, handleSubmit, control} = useForm({defaultValues: {gymCode: '', password: '', keepLogin: false}});
    const [gymCode, password, keepLogin] = useWatch({control, name: ['gymCode', 'password', 'keepLogin']});
    const isFilled = gymCode.trim() !== '' && password !== '';

    // 로그인하고 다음 화면으로 넘어가는 중인지. useAuth.login 은 조금 기다린 뒤 이동해서, 그동안 버튼을 다시 누르지 못하게 한다
    const [isLeaving, setIsLeaving] = useState(false);

    // Figma 로그인 버튼(31:76884) → 대시보드(1:88)
    const signInMutation = useMutation({
        mutationFn: () => ownerAuthApi.signIn({code: gymCode.trim(), password, keep_login: keepLogin ? 1 : 0}, {skipAlertMessages: [SIGN_IN_FAILED_MESSAGE]}),
        onError: async (error) => {
            if (!isRejectedWith(error, SIGN_IN_FAILED_MESSAGE)) return;
            const isRetry = await showConfirm({title: '로그인 정보를 확인해 주세요', description: '헬스장 코드 또는 비밀번호가 올바르지 않습니다.', confirmLabel: '다시 입력', cancelLabel: '비밀번호 찾기'});
            if (isRetry === false) router.push('/owner/password-reset');
        },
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
                <PasswordInput id={`${fieldId}-password`} autoComplete="current-password" {...register('password')} wrapperClassName="mt-[4.33px]" className={authInputClassName}/>

                <div className="mt-[12.34px] flex flex-wrap items-start gap-x-[12px] gap-y-[8px]">
                    <label className="flex min-w-0 cursor-pointer items-start gap-[6px]">
                        <input type="checkbox" {...register('keepLogin')} className="peer sr-only"/>
                        <AuthCheckBox checked={keepLogin}/>
                        <span className={`font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>로그인 상태 유지</span>
                    </label>
                    {/* 비밀번호 찾기(/owner/password-reset). 로그인 화면 위에 Figma 17 의 창을 띄운다 */}
                    <span className="ml-auto flex flex-wrap justify-end gap-x-[12px]">
                        {/* 코드 찾기(Figma 17)는 서버에 없어 누를 수 없다 */}
                        <button type="button" disabled className={`flex-none font-bold whitespace-nowrap opacity-40 ${bodySmallClassName} text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]`}>코드 찾기</button>
                        <Link href="/owner/password-reset" className={`flex-none cursor-pointer font-bold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                            비밀번호 찾기
                        </Link>
                    </span>
                </div>

                <button type="submit" disabled={!isFilled || signInMutation.isPending || isLeaving} className={`mt-[21.66px] ${authSubmitClassName}`}>로그인</button>
            </form>

            <div className="mt-[21px] flex items-center">
                <span className={dividerLineClassName}/>
                <span className={`mr-[7.75px] ml-[10px] flex-none font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>또는</span>
                <span className={dividerLineClassName}/>
            </div>

            {/* Figma 1:14445 → 센터 가입 · 헬스장 정보(1:14450) */}
            <AuthLinkCard href="/owner/sign-up" text="아직 헬스장이 등록되지 않았다면?" actionText="가입하기 →" className="mt-[13.59px]"/>
        </>
    );
}
