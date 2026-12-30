'use client';

import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactInput from "@/components/ContactInput";
import CenterModal from "@/components/app/CenterModal";
import AuthPasswordFields from "@/components/owner/AuthPasswordFields";
import {authDescriptionClassName, authInputClassName, authLabelClassName} from "@/components/owner/authClassNames";
import {
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    dialogTitleClassName,
    modalPanelClassName,
    primaryTextClassName,
    surfaceClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";
import useContactVerification, {verificationCodeLength} from "@/hooks/useContactVerification";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import ownerContactVerificationsApi from "@/lib/api/owner/ownerContactVerificationsApi";
import Regex from "@/lib/util/regex";
import {CONTACT_VERIFICATION_REQUIRED_MESSAGE} from "@/lib/util/constants";
import {addHyphen, extractNumber, formatRemainingTime, isRejectedWith, limitString} from "@/lib/util/utils";

// 대표 웹 비밀번호 찾기. Figma 17 · 헬스장 코드·비밀번호 찾기, 11 · 가입·인증·계정 복구의 창 네 개를 로그인 화면 위에 차례로 띄운다
//   헬스장 코드와 대표자 휴대폰 → 인증번호 → 새 비밀번호 → 완료
// 요청: 인증번호 받기 POST /api/owner/contact-verifications, 확인 /verify, 비밀번호 변경 POST /api/owner/password-reset (code, contact, password, password_confirmation)
// 코드와 휴대폰이 맞는지는 마지막 요청에서만 알 수 있다. 맞지 않거나 인증이 만료되면 서버 문구 알림 뒤 첫 창으로 돌아간다 (적은 코드와 휴대폰은 남긴다)
// 시안의 코드 찾기(헬스장 코드를 잊은 경우)는 서버에 없어 두지 않았다

const serverMismatchMessage = '헬스장 코드와 대표자 휴대폰이 맞지 않습니다.';

const buttonClassName = `flex h-[42px] cursor-pointer items-center justify-center rounded-[12px] border px-[18px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName}`;
const secondaryButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const primaryButtonClassName = `${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;
const buttonRowClassName = 'mt-[20px] flex justify-end gap-[8px]';

export default function PasswordResetModal() {
    const titleId = useId();
    const router = useRouter();
    // 첫 창으로 되돌릴 때는 안쪽을 새로 그려 인증 상태를 비운다
    const [draft, setDraft] = useState({attempt: 0, gymCode: '', contact: ''});
    const close = () => router.replace('/owner/login');

    return (
        <CenterModal
            isOpen
            onClose={close}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={`p-[28px] ${modalPanelClassName}`}
        >
            <PasswordResetSteps
                key={draft.attempt}
                titleId={titleId}
                initialValues={draft}
                onClose={close}
                onRestart={({gymCode, contact}) => setDraft(previous => ({attempt: previous.attempt + 1, gymCode, contact}))}
            />
        </CenterModal>
    );
}

function StepHeading({titleId, title, description}) {
    return (
        <>
            <h2 id={titleId} className={dialogTitleClassName}>{title}</h2>
            <p className={`mt-[8px] break-keep ${authDescriptionClassName}`}>{description}</p>
        </>
    );
}

function PasswordResetSteps({titleId, initialValues, onClose, onRestart}) {
    const fieldId = useId();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: {gymCode: initialValues.gymCode, contact: initialValues.contact, verifyCode: '', password: '', passwordConfirm: ''}});
    const values = useWatch({control});
    const restart = () => onRestart({gymCode: values.gymCode, contact: values.contact});

    const resetMutation = useMutation({
        mutationFn: (resetValues) => ownerAuthApi.resetPassword({
            code: resetValues.gymCode.trim(),
            contact: resetValues.contact,
            password: resetValues.password,
            password_confirmation: resetValues.passwordConfirm,
        }),
        onError: (error) => {
            if (isRejectedWith(error, serverMismatchMessage) || isRejectedWith(error, CONTACT_VERIFICATION_REQUIRED_MESSAGE)) restart();
        },
    });

    // 인증번호를 확인하면 새 비밀번호 창으로 넘어가기만 한다. 비밀번호 변경은 그 창의 버튼이 보낸다
    const verifiedMutation = useMutation({mutationFn: async () => null});
    const verification = useContactVerification({
        contact: values.contact,
        code: values.verifyCode,
        onResetCode: () => setValue('verifyCode', ''),
        submitMutation: verifiedMutation,
        verificationApi: ownerContactVerificationsApi,
    });

    if (resetMutation.isSuccess) {
        return (
            <>
                <StepHeading titleId={titleId} title="비밀번호를 변경했습니다" description="새 비밀번호로 대표 웹에 로그인해 주세요."/>
                <button type="button" onClick={onClose} className={`mt-[20px] w-full ${primaryButtonClassName}`}>로그인</button>
            </>
        );
    }

    if (verification.isVerified) {
        const canReset = Regex.PASSWORD.test(values.password) && values.passwordConfirm === values.password;
        return (
            <form onSubmit={handleSubmit(resetValues => resetMutation.mutate(resetValues))}>
                <StepHeading titleId={titleId} title="새 비밀번호를 설정해 주세요" description="인증이 완료됐습니다. 변경한 비밀번호로 다시 로그인해 주세요."/>
                <div className="mt-[9px]">
                    <AuthPasswordFields register={register} control={control} label="새 비밀번호"/>
                </div>
                <div className={buttonRowClassName}>
                    <button type="button" onClick={onClose} className={secondaryButtonClassName}>취소</button>
                    <button type="submit" disabled={!canReset || resetMutation.isPending} className={primaryButtonClassName}>비밀번호 변경</button>
                </div>
            </form>
        );
    }

    if (verification.hasSentCode) {
        return (
            <form onSubmit={event => {
                event.preventDefault();
                if (verification.canSubmit && !verification.isPending) verification.submit();
            }}>
                <StepHeading titleId={titleId} title="인증번호를 입력해 주세요" description={`${addHyphen(values.contact)}로 보낸 문자에서 번호를 확인해 주세요.`}/>
                <label htmlFor={`${fieldId}-verify`} className={`mt-[20px] tabular-nums ${authLabelClassName}`}>인증번호 · 남은 시간 {formatRemainingTime(verification.remainingSeconds)}</label>
                {/* 센터 가입 인증번호 칸과 같이 숫자만 6자리까지 남긴다 (붙여넣은 '123 456', '123-456' 도 숫자 6자리가 된다) */}
                <input
                    id={`${fieldId}-verify`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    {...register('verifyCode', {onChange: event => setValue('verifyCode', limitString(extractNumber(event.target.value), verificationCodeLength))})}
                    className={`mt-[4.33px] ${authInputClassName}`}
                />
                <div className={buttonRowClassName}>
                    <button type="button" onClick={verification.sendCode} disabled={verification.isPending} className={secondaryButtonClassName}>다시 받기</button>
                    <button type="submit" disabled={!verification.canSubmit || verification.isPending} className={primaryButtonClassName}>인증 후 비밀번호 재설정</button>
                </div>
                <button type="button" onClick={restart} className={`mt-[14px] block w-full cursor-pointer text-center font-bold ${captionClassName} ${tertiaryTextClassName}`}>번호 변경</button>
            </form>
        );
    }

    const canSend = values.gymCode.trim() !== '' && Regex.MOBILE.test(values.contact) && !verification.isPending;
    return (
        <form onSubmit={event => {
            event.preventDefault();
            if (canSend) verification.sendCode();
        }}>
            <StepHeading titleId={titleId} title="대표자 번호로 인증해 주세요" description="센터에 등록된 휴대폰으로 인증번호를 보내드립니다."/>
            <label htmlFor={`${fieldId}-code`} className={`mt-[20px] ${authLabelClassName}`}>헬스장 코드</label>
            <input id={`${fieldId}-code`} type="text" autoComplete="username" {...register('gymCode')} className={`mt-[4.33px] ${authInputClassName}`}/>
            <label htmlFor={`${fieldId}-contact`} className={`mt-[11px] ${authLabelClassName}`}>대표자 휴대폰 번호</label>
            {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
            <ContactInput isMobile control={control} name="contact" id={`${fieldId}-contact`} labelClassName="mt-[4.33px] block" className={authInputClassName}/>
            <div className={buttonRowClassName}>
                <button type="button" onClick={onClose} className={secondaryButtonClassName}>취소</button>
                <button type="submit" disabled={!canSend} className={primaryButtonClassName}>인증번호 받기</button>
            </div>
        </form>
    );
}
