'use client';

import {getVerificationDialogs} from "@/components/owner/ownerAuthDialogs";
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
// 코드와 휴대폰이 맞는지는 마지막 요청에서만 알 수 있다. 맞지 않으면 시안의 '입력한 정보를 확인해 주세요' 창을 띄우고, 다시 입력하면 첫 창에서 코드만 고치면 된다 (인증은 남아 있어 문자를 다시 받지 않는다)
//   인증이 만료됐으면 서버 문구 알림 뒤 첫 창에서 인증번호를 다시 받는다
// 코드를 잊은 경우는 코드 찾기(/owner/find-code, FindCodeModal)

const serverMismatchMessage = '헬스장 코드와 대표자 휴대폰이 맞지 않습니다.';

const buttonClassName = `flex h-[42px] cursor-pointer items-center justify-center rounded-[12px] border px-[18px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName}`;
const secondaryButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const primaryButtonClassName = `${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;
const buttonRowClassName = 'mt-[20px] flex justify-end gap-[8px]';

export default function PasswordResetModal() {
    const titleId = useId();
    const router = useRouter();
    const close = () => router.replace('/owner/login');

    return (
        <CenterModal
            isOpen
            onClose={close}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={`p-[28px] ${modalPanelClassName}`}
        >
            <PasswordResetSteps titleId={titleId} onClose={close}/>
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

function PasswordResetSteps({titleId, onClose}) {
    const fieldId = useId();
    const router = useRouter();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: {gymCode: '', contact: '', verifyCode: '', password: '', passwordConfirm: ''}});
    const values = useWatch({control});
    // 첫 창으로 돌아온 까닭. 'mismatch': 불일치 안내 창, 'account': 코드나 번호 고치기, 'expired': 인증 만료라 다시 받기
    const [editing, setEditing] = useState(null);

    const resetMutation = useMutation({
        mutationFn: (resetValues) => ownerAuthApi.resetPassword({
            code: resetValues.gymCode.trim(),
            contact: resetValues.contact,
            password: resetValues.password,
            password_confirmation: resetValues.passwordConfirm,
        }, {skipAlertMessages: [serverMismatchMessage]}),
        onError: (error) => {
            if (isRejectedWith(error, serverMismatchMessage)) setEditing('mismatch');
            else if (isRejectedWith(error, CONTACT_VERIFICATION_REQUIRED_MESSAGE)) setEditing('expired');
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
        ...getVerificationDialogs(() => setEditing('account')),
    });

    if (resetMutation.isSuccess) {
        return (
            <>
                <StepHeading titleId={titleId} title="비밀번호를 변경했습니다" description="새 비밀번호로 대표 웹에 로그인해 주세요."/>
                <button type="button" onClick={onClose} className={`mt-[20px] w-full ${primaryButtonClassName}`}>로그인</button>
            </>
        );
    }

    if (editing === 'mismatch') {
        return (
            <>
                <StepHeading titleId={titleId} title="입력한 정보를 확인해 주세요" description="헬스장 코드와 대표자 휴대폰 번호가 일치하지 않습니다. 코드를 잊었다면 먼저 코드를 찾아 주세요."/>
                <div className={buttonRowClassName}>
                    <button type="button" onClick={() => router.replace('/owner/find-code')} className={secondaryButtonClassName}>코드 찾기</button>
                    <button type="button" onClick={() => setEditing('account')} className={primaryButtonClassName}>다시 입력</button>
                </div>
            </>
        );
    }

    // 확인을 마쳤으면 새 비밀번호 창, 아니면 인증번호를 보냈는지에 따라 인증번호 창과 첫 창
    const isAccountStep = editing === 'account' || (editing === 'expired' && verification.isVerified) || (!verification.isVerified && !verification.hasSentCode);

    if (!isAccountStep && verification.isVerified) {
        const canReset = Regex.PASSWORD.test(values.password) && values.passwordConfirm === values.password;
        return (
            <form key="password" onSubmit={handleSubmit(resetValues => resetMutation.mutate(resetValues))}>
                <StepHeading titleId={titleId} title="새 비밀번호를 설정해 주세요" description="인증이 완료됐습니다. 변경한 비밀번호로 다시 로그인해 주세요."/>
                <div className="mt-[9px]">
                    <AuthPasswordFields register={register} control={control} label="새 비밀번호" confirmLabel="비밀번호 확인"/>
                </div>
                <div className={buttonRowClassName}>
                    <button type="button" onClick={onClose} className={secondaryButtonClassName}>취소</button>
                    <button type="submit" disabled={!canReset || resetMutation.isPending} className={primaryButtonClassName}>비밀번호 변경</button>
                </div>
            </form>
        );
    }

    if (!isAccountStep) {
        return (
            <form key="verify" onSubmit={event => {
                event.preventDefault();
                if (!verification.canSubmit || verification.isPending) return;
                setEditing(null);
                verification.submit();
            }}>
                <StepHeading titleId={titleId} title="인증번호를 입력해 주세요" description={`${addHyphen(values.contact)}로 보낸 문자에서 번호를 확인해 주세요.`}/>
                <label htmlFor={`${fieldId}-verify`} className={`mt-[20px] tabular-nums ${authLabelClassName}`}>인증번호 · 남은 시간 {formatRemainingTime(verification.remainingSeconds).padStart(5, '0')}</label>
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
                <button type="button" onClick={() => setEditing('account')} className={`mt-[14px] block w-full cursor-pointer text-center font-bold ${captionClassName} ${tertiaryTextClassName}`}>번호 변경</button>
            </form>
        );
    }

    const canSend = values.gymCode.trim() !== '' && Regex.MOBILE.test(values.contact) && !verification.isPending;
    // 코드만 고치는 경우처럼 같은 번호의 인증이 남아 있으면 문자를 다시 보내지 않고 새 비밀번호 창으로 간다
    const keepsVerification = editing === 'account' && verification.isVerified;
    return (
        <form key="account" onSubmit={event => {
            event.preventDefault();
            if (!canSend) return;
            if (keepsVerification) {
                setEditing(null);
                return;
            }
            if (editing === 'account') setEditing(null);
            verification.sendCode();
        }}>
            <StepHeading titleId={titleId} title="대표자 번호로 인증해 주세요" description="센터에 등록된 휴대폰으로 인증번호를 보내드립니다."/>
            <label htmlFor={`${fieldId}-code`} className={`mt-[20px] ${authLabelClassName}`}>헬스장 코드</label>
            <input id={`${fieldId}-code`} type="text" autoComplete="username" {...register('gymCode')} className={`mt-[4.33px] ${authInputClassName}`}/>
            <label htmlFor={`${fieldId}-contact`} className={`mt-[11px] ${authLabelClassName}`}>대표자 휴대폰 번호</label>
            {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
            <ContactInput isMobile control={control} name="contact" id={`${fieldId}-contact`} labelClassName="mt-[4.33px] block" className={authInputClassName}/>
            <div className={buttonRowClassName}>
                <button type="button" onClick={onClose} className={secondaryButtonClassName}>취소</button>
                <button type="submit" disabled={!canSend} className={primaryButtonClassName}>{keepsVerification ? '다음' : '인증번호 받기'}</button>
            </div>
        </form>
    );
}
