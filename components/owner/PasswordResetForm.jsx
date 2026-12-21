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

const emptyValues = {gymCode: '', contact: '', verifyCode: '', password: '', passwordConfirm: ''};

const contactMinLength = 10;

const sendCodeButtonClassName = `flex h-[46px] min-w-[110px] flex-none cursor-pointer items-center justify-center rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap ${labelClassName} text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

export default function PasswordResetForm() {
    const fieldId = useId();
    const router = useRouter();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const isFilled = values.gymCode.trim() !== ''
        && values.contact.length >= contactMinLength
        && Regex.PASSWORD.test(values.password)
        && values.passwordConfirm === values.password;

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
                    <ContactInput control={control} name="contact" id={`${fieldId}-contact`} labelClassName="block min-w-0 flex-1" className={authInputClassName}/>
                    <AuthSendCodeButton verification={verification} contact={values.contact} disabledClassName="disabled:opacity-40" className={sendCodeButtonClassName}/>
                </div>

                <label htmlFor={`${fieldId}-verify`} className={`mt-[11px] ${authLabelClassName}`}>인증번호</label>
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
