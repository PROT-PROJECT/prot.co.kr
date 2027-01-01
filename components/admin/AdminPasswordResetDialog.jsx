'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import {adminAuthButtonClassName, adminAuthInputClassName, adminAuthLabelClassName, adminAuthPrimaryButtonClassName} from "@/components/admin/AdminLoginScreen";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import {MetaSlash} from "@/components/admin/AdminCaseParts";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {adminSelectArrowClassName} from "@/components/admin/adminClassNames";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import Regex from "@/lib/util/regex";
import {extractNumber, limitString} from "@/lib/util/utils";
import PasswordInput from "@/components/app/PasswordInput";

// 서버(AdminPasswordResetController)의 틀린 인증번호 문구. 이 문구면 인증번호 단계로 돌아간다
const WRONG_CODE_MESSAGE = '인증번호가 맞지 않거나 만료됐습니다.';

const smallTextClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const errorClassName = `font-semibold ${smallTextClassName} text-[#c52f25] dark:text-[#ff8075]`;

const maskEmail = email => {
    const [name, domain] = email.split('@');
    return `${name.slice(0, 2)}•••@${domain}`;
};

// 창이 맨 위 층에 떠서 공용 알림은 뒤에 가려진다. 알림을 끄고 오류를 창 안에 적는다
export const getErrorText = error => {
    if (!error) return null;
    if (!error.response) return '인터넷 연결이 끊겼어요. 연결을 확인한 뒤 다시 시도해 주세요.';
    const {status, data} = error.response;
    if (status === 429) return '요청이 많아요. 잠시 뒤 다시 시도해 주세요.';
    if ((status === 403 || status === 422) && data?.message) return data.message;
    return '예상치 못한 오류가 발생했어요. 다시 시도해 주세요.';
};

// 본사 비밀번호 재설정 창 (Figma 본사 / 계정 확인, 인증 실패, 새 비밀번호 입력, 재설정 완료)
// 서버에는 인증번호만 따로 확인하는 API 가 없어, 인증번호는 새 비밀번호와 함께 보내고 틀리면 인증번호 단계로 돌아온다
export default function AdminPasswordResetDialog() {
    const fieldId = useId();
    const router = useRouter();
    const dialogRef = useRef(null);
    const [step, setStep] = useState('account');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [isWrongCode, setIsWrongCode] = useState(false);
    const [isResent, setIsResent] = useState(false);

    useEffect(() => {
        if (dialogRef.current.open) return;
        dialogRef.current.showModal();
        // 닫힌 창에서는 autoFocus 가 안 먹어 연 뒤에 옮긴다
        dialogRef.current.querySelector('input')?.focus();
    }, []);

    const sendMutation = useMutation({
        mutationFn: () => adminAuthApi.sendPasswordResetCode({email: email.trim()}, {skipAlert: true}),
        // 연결이 끊겨도 기다리지 않고 바로 실패시켜 안내한다
        networkMode: 'always',
        onMutate: () => setIsResent(false),
        onSuccess: () => {
            setIsResent(step === 'code');
            setCode('');
            setIsWrongCode(false);
            setStep('code');
        },
    });
    const resetMutation = useMutation({
        mutationFn: () => adminAuthApi.resetPassword(
            {email: email.trim(), code, password, password_confirmation: passwordConfirm},
            {skipAlert: true},
        ),
        networkMode: 'always',
        onSuccess: () => setStep('done'),
        onError: error => {
            if (error.response?.data?.message !== WRONG_CODE_MESSAGE) return;
            setIsWrongCode(true);
            setIsResent(false);
            setStep('code');
        },
    });

    // 비밀번호를 바꾸는 중에 닫으면 결과를 알 수 없다
    const isLocked = resetMutation.isPending;
    const close = () => {
        if (!isLocked) router.replace('/admin/login');
    };
    let errorText = null;
    if (step === 'password') errorText = getErrorText(resetMutation.error);
    else if (step !== 'done') errorText = getErrorText(sendMutation.error);

    const isPasswordInvalid = password !== '' && !Regex.PASSWORD.test(password);
    const isMismatched = passwordConfirm !== '' && passwordConfirm !== password;

    const steps = {
        account: {
            title: '비밀번호 재설정',
            description: '본사 업무 이메일로 인증번호를 보내드려요.',
            submitLabel: '인증번호 받기',
            isDisabled: email.trim() === '' || sendMutation.isPending,
            onSubmit: () => sendMutation.mutate(),
        },
        code: {
            title: '인증번호를 확인해 주세요',
            description: <>본사 관리자<MetaSlash/>{step === 'code' && maskEmail(email.trim())}</>,
            cancelLabel: '재발송',
            onCancel: () => sendMutation.mutate(),
            submitLabel: isWrongCode ? '다시 확인' : '확인',
            isDisabled: code.length !== 6 || sendMutation.isPending,
            onSubmit: () => {
                setIsWrongCode(false);
                resetMutation.reset();
                sendMutation.reset();
                setStep('password');
            },
        },
        password: {
            title: '새 비밀번호 설정',
            description: '본사 업무 계정의 비밀번호를 변경해요.',
            submitLabel: '비밀번호 변경',
            isDisabled: !Regex.PASSWORD.test(password) || password !== passwordConfirm || resetMutation.isPending,
            onSubmit: () => resetMutation.mutate(),
        },
        done: {
            title: '비밀번호를 변경했어요',
            description: '새 비밀번호로 본사 관리자 계정에 로그인해 주세요.',
            submitLabel: '본사 로그인',
            onSubmit: close,
        },
    };
    const current = steps[step];

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={`${fieldId}-title`}
            onCancel={event => {
                event.preventDefault();
                close();
            }}
            // Chrome 은 Esc 를 연달아 누르면 위의 막기를 건너뛰고 닫는다
            onClose={() => isLocked && dialogRef.current.showModal()}
            className={`m-auto w-[520px] max-w-[calc(100%-32px)] rounded-[20px] p-[24px] backdrop:bg-black/40 ${surfaceClassName} ${primaryTextClassName}`}
        >
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id={`${fieldId}-title`} className="text-[20px] leading-[28px] font-bold">{current.title}</h2>
                <button type="button" aria-label="닫기" onClick={close} disabled={isLocked} className={`flex size-[26px] flex-none cursor-pointer disabled:cursor-default disabled:opacity-40 items-center justify-center ${secondaryTextClassName}`}><AdminNavIcon name="close" className="size-[26px]"/></button>
            </div>
            <p className={`mt-[15px] ${smallTextClassName} ${secondaryTextClassName}`}>{current.description}</p>

            <form
                onSubmit={event => {
                    event.preventDefault();
                    if (!current.isDisabled) current.onSubmit();
                }}
            >
                {step === 'account' && (
                    <>
                        <label htmlFor={`${fieldId}-type`} className={`mt-[32px] ${adminAuthLabelClassName}`}>계정 유형</label>
                        <select id={`${fieldId}-type`} className={`mt-[8px] ${adminAuthInputClassName} ${adminSelectArrowClassName}`}>
                            <option>본사 관리자</option>
                        </select>
                        <label htmlFor={`${fieldId}-email`} className={`mt-[20px] ${adminAuthLabelClassName}`}>업무 이메일</label>
                        <input id={`${fieldId}-email`} type="email" autoComplete="username" autoFocus placeholder="admin@example.com" value={email} onChange={event => setEmail(event.target.value)} className={`mt-[8px] ${adminAuthInputClassName}`}/>
                    </>
                )}
                {step === 'code' && (
                    <>
                        <label htmlFor={`${fieldId}-code`} className={`mt-[29px] ${adminAuthLabelClassName}`}>인증번호</label>
                        <input id={`${fieldId}-code`} inputMode="numeric" autoComplete="one-time-code" autoFocus aria-invalid={isWrongCode} value={code} onChange={event => setCode(limitString(extractNumber(event.target.value), 6))} className={`mt-[8px] ${adminAuthInputClassName}`}/>
                        <p aria-live="polite" className={`mt-[18px] min-h-[40px] ${isWrongCode ? errorClassName : `${smallTextClassName} ${secondaryTextClassName}`}`}>
                            {isWrongCode ? '인증번호가 일치하지 않거나 만료됐어요. 재발송해 주세요.' : `등록된 관리자 이메일이면 인증번호를 ${isResent ? '다시 ' : ''}보냈어요. 10분 안에 입력해 주세요.`}
                        </p>
                    </>
                )}
                {step === 'password' && (
                    <>
                        <label htmlFor={`${fieldId}-password`} className={`mt-[30px] ${adminAuthLabelClassName}`}>새 비밀번호</label>
                        <PasswordInput buttonLabel="새 비밀번호 보기" id={`${fieldId}-password`} autoComplete="new-password" autoFocus aria-invalid={isPasswordInvalid} value={password} onChange={event => setPassword(event.target.value)} wrapperClassName="mt-[8px]" className={adminAuthInputClassName}/>
                        <p className={`mt-[4px] min-h-[20px] ${isPasswordInvalid ? errorClassName : `${smallTextClassName} ${secondaryTextClassName}`}`}>영문 대소문자, 숫자, 특수문자 중 3가지, 8~16자</p>
                        <label htmlFor={`${fieldId}-confirm`} className={`mt-[3px] ${adminAuthLabelClassName}`}>새 비밀번호 확인</label>
                        <PasswordInput buttonLabel="새 비밀번호 확인 보기" id={`${fieldId}-confirm`} autoComplete="new-password" aria-invalid={isMismatched} value={passwordConfirm} onChange={event => setPasswordConfirm(event.target.value)} wrapperClassName="mt-[8px]" className={adminAuthInputClassName}/>
                        <p aria-live="polite" className={`mt-[4px] min-h-[20px] ${errorClassName}`}>{isMismatched && '비밀번호가 일치하지 않아요.'}</p>
                    </>
                )}

                {errorText && <p role="alert" className={`mt-[16px] ${errorClassName}`}>{errorText}</p>}

                <div className={`flex gap-[10px] ${{account: 'mt-[50px]', code: 'mt-[78px]', password: 'mt-[18px]', done: 'mt-[71px]'}[step]}`}>
                    {step !== 'done' && (
                        <button type="button" onClick={current.onCancel ?? close} disabled={isLocked || (step === 'code' && sendMutation.isPending)} className={`h-[46px] w-[162px] flex-none disabled:cursor-default disabled:opacity-40 ${adminAuthButtonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                            {current.cancelLabel ?? '취소'}
                        </button>
                    )}
                    <button type="submit" disabled={current.isDisabled} className={`h-[46px] flex-1 ${adminAuthPrimaryButtonClassName}`}>{current.submitLabel}</button>
                </div>
            </form>
        </dialog>
    );
}
