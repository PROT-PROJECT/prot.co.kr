'use client';

import {useId} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactInput from "@/components/ContactInput";
import AuthLinkCard from "@/components/owner/AuthLinkCard";
import AuthPasswordFields from "@/components/owner/AuthPasswordFields";
import AuthSendCodeButton from "@/components/owner/AuthSendCodeButton";
import {authDescriptionClassName, authInputClassName, authLabelClassName, authSubmitClassName, authTitleClassName} from "@/components/owner/authClassNames";
import {labelClassName} from "@/components/owner/ownerClassNames";
import useContactVerification, {verificationCodeLength} from "@/hooks/useContactVerification";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import ownerContactVerificationsApi from "@/lib/api/owner/ownerContactVerificationsApi";
import {extractNumber, limitString} from "@/lib/util/utils";
import Regex from "@/lib/util/regex";

// 대표 웹 비밀번호 찾기 입력. 헬스장 코드, 대표자 휴대폰과 인증번호, 새 비밀번호, 새 비밀번호 확인
// 제목, 입력칸, 칸 이름, 제출 버튼, 아래 링크 줄은 로그인(AuthLoginForm)과 같은 모양이고, 칸은 비워 두고 시작한다
// 비밀번호 변경은 헬스장 코드, 휴대폰 10자리 이상, 인증번호 6자리, 비밀번호 규칙(백엔드와 같은 Regex.PASSWORD), 비밀번호 확인이 맞고 인증번호를 받은 뒤에 누를 수 있다
// 인증번호 받기: POST /api/owner/contact-verifications (01). 보낸 뒤 3분 동안 남은 시간을 보이고 지나면 재발송이다 (AuthSendCodeButton, 정해야할것 대표연동-1)

const emptyValues = {gymCode: '', contact: '', verifyCode: '', password: '', passwordConfirm: ''};

const contactMinLength = 10;

// 인증번호 받기 (PROT / Controls Kind=Secondary 색). 옆 입력칸과 같은 높이, 모서리로 둔다
// 최소 폭은 '인증번호 받기' 글자 폭이다. 남은 시간 '2:59', 재발송으로 바뀌어도 휴대폰 칸 폭이 그대로다
const sendCodeButtonClassName = `flex h-[46px] min-w-[110px] flex-none cursor-pointer items-center justify-center rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap ${labelClassName} text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function PasswordResetForm() {
    const fieldId = useId();
    const router = useRouter();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const isFilled = values.gymCode.trim() !== ''
        && values.contact.length >= contactMinLength
        && Regex.PASSWORD.test(values.password)
        && values.passwordConfirm === values.password;

    // 비밀번호 변경: 인증번호 확인(POST /api/owner/contact-verifications/verify) 뒤 POST /api/owner/password-reset (code, contact, password, password_confirmation. 01)
    //   틀린 인증번호, 헬스장 코드와 휴대폰이 맞지 않음은 서버 문구가 알림으로 뜨고 이 화면에 머문다
    // 바꾸면 로그인으로 간다. 비밀번호 찾기를 마치는 이동이라 기록을 바꿔 뒤로가기로 입력 화면에 돌아오지 않게 한다
    const resetMutation = useMutation({
        mutationFn: (resetValues) => ownerAuthApi.resetPassword({
            code: resetValues.gymCode.trim(),
            contact: resetValues.contact,
            password: resetValues.password,
            password_confirmation: resetValues.passwordConfirm,
        }),
        onSuccess: () => router.replace('/owner/login'),
    });

    const verification = useContactVerification({
        contact: values.contact,
        code: values.verifyCode,
        onResetCode: () => setValue('verifyCode', ''),
        submitMutation: resetMutation,
        verificationApi: ownerContactVerificationsApi,
    });
    // 성공한 뒤에도(isSuccess) 로그인으로 넘어갈 때까지 막는다
    const isSubmitDisabled = !isFilled || !verification.isCodeStep || !verification.canSubmit || verification.isPending || resetMutation.isSuccess;

    return (
        <>
            <h1 className={authTitleClassName}>비밀번호 찾기</h1>
            <p className={`mt-[4px] ${authDescriptionClassName}`}>헬스장 코드와 가입할 때 인증한 대표자 휴대폰으로 확인해요.</p>

            <form onSubmit={handleSubmit(resetValues => verification.submit(resetValues))} className="mt-[23.67px]">
                <label htmlFor={`${fieldId}-code`} className={authLabelClassName}>헬스장 코드</label>
                <input id={`${fieldId}-code`} type="text" autoComplete="username" {...register('gymCode')} className={`mt-[4.33px] ${authInputClassName}`}/>

                <label htmlFor={`${fieldId}-contact`} className={`mt-[11px] ${authLabelClassName}`}>대표자 휴대폰</label>
                <div className="mt-[4.33px] flex gap-[10px]">
                    {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
                    <ContactInput isMobile control={control} name="contact" id={`${fieldId}-contact`} labelClassName="block min-w-0 flex-1" className={authInputClassName}/>
                    <AuthSendCodeButton verification={verification} contact={values.contact} disabledClassName="disabled:opacity-40" className={sendCodeButtonClassName}/>
                </div>

                <label htmlFor={`${fieldId}-verify`} className={`mt-[11px] ${authLabelClassName}`}>인증번호</label>
                {/* 센터 가입 인증번호 칸과 같이 숫자만 6자리까지 남긴다 (붙여넣은 '123 456', '123-456' 도 숫자 6자리가 된다) */}
                <input
                    id={`${fieldId}-verify`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="• • • • • •"
                    {...register('verifyCode', {onChange: event => setValue('verifyCode', limitString(extractNumber(event.target.value), verificationCodeLength))})}
                    readOnly={verification.isVerified}
                    className={`mt-[4.33px] ${authInputClassName} placeholder:font-normal placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                />

                <AuthPasswordFields register={register} control={control} label="새 비밀번호"/>

                <button type="submit" disabled={isSubmitDisabled} className={`mt-[16px] ${authSubmitClassName}`}>비밀번호 변경</button>
            </form>

            <AuthLinkCard href="/owner/login" text="비밀번호가 기억나셨나요?" actionText="로그인으로 돌아가기 →" className="mt-[16px]"/>
        </>
    );
}
