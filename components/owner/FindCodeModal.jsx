'use client';

import {getVerificationDialogs} from "@/components/owner/ownerAuthDialogs";
import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactInput from "@/components/ContactInput";
import CenterModal from "@/components/app/CenterModal";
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
import {showAlert} from "@/lib/util/dialog";
import {addHyphen, copyToClipboard, extractNumber, formatRemainingTime, isRejectedWith, limitString} from "@/lib/util/utils";

// 대표 웹 헬스장 코드 찾기. Figma 17 의 코드 찾기 창: 대표자 휴대폰 → 인증번호 → 코드 확인 (등록한 센터가 없으면 안내)
// 요청: 인증번호 받기, 확인(/api/owner/contact-verifications) 뒤 POST /api/owner/find-code (contact)
const notRegisteredMessage = '이 번호로 등록된 헬스장이 없어요.';

const buttonClassName = `flex h-[42px] cursor-pointer items-center justify-center rounded-[12px] border px-[18px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName}`;
const secondaryButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const primaryButtonClassName = `${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;
const buttonRowClassName = 'mt-[20px] flex justify-end gap-[8px]';

export default function FindCodeModal() {
    const titleId = useId();
    const router = useRouter();
    const close = () => router.replace('/owner/login');
    // 번호를 다시 입력할 때 처음부터 (쓴 인증은 서버에서 지워진다)
    const [attempt, setAttempt] = useState(0);

    return (
        <CenterModal
            isOpen
            onClose={close}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={`p-[28px] ${modalPanelClassName}`}
        >
            <FindCodeSteps key={attempt} titleId={titleId} onClose={close} onRestart={() => setAttempt(n => n + 1)}/>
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

function FindCodeSteps({titleId, onClose, onRestart}) {
    const fieldId = useId();
    const {register, control, setValue} = useForm({defaultValues: {contact: '', verifyCode: ''}});
    const values = useWatch({control});
    const [isChangingContact, setIsChangingContact] = useState(false);

    const findMutation = useMutation({
        mutationFn: () => ownerAuthApi.findCode({contact: values.contact}, {skipAlertMessages: [notRegisteredMessage]}).then(response => response.data.data.centers),
        onError: (error) => {
            // 인증이 만료됐으면 서버 문구 알림 뒤 처음부터 다시 받는다
            if (isRejectedWith(error, CONTACT_VERIFICATION_REQUIRED_MESSAGE)) onRestart();
        },
    });

    const verification = useContactVerification({
        contact: values.contact,
        code: values.verifyCode,
        onResetCode: () => setValue('verifyCode', ''),
        submitMutation: findMutation,
        verificationApi: ownerContactVerificationsApi,
        ...getVerificationDialogs(() => setIsChangingContact(true)),
    });

    if (findMutation.isSuccess) {
        const centers = findMutation.data;
        const copy = async (code) => {
            if (await copyToClipboard(code)) showAlert({title: '헬스장 코드를 복사했습니다', description: code});
        };

        return (
            <>
                <StepHeading titleId={titleId} title="헬스장 코드를 확인해 주세요" description="대표자 휴대폰 인증을 완료했습니다."/>
                <ul className="mt-[20px] flex max-h-[240px] flex-col gap-[8px] overflow-y-auto">
                    {centers.map(center => (
                        <li key={center.code} className="rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] py-[12px] text-center dark:bg-[#303030]">
                            <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{center.name}</p>
                            <p className={`mt-[4px] text-[24px] leading-[34px] font-bold ${primaryTextClassName}`}>{center.code}</p>
                            {/* 지점이 여럿이면 지점마다 복사한다 (시안은 한 지점) */}
                            {centers.length > 1 && <button type="button" onClick={() => copy(center.code)} className={`cursor-pointer font-bold ${captionClassName} ${tertiaryTextClassName}`}>코드 복사</button>}
                        </li>
                    ))}
                </ul>
                <div className={buttonRowClassName}>
                    {centers.length === 1 && <button type="button" onClick={() => copy(centers[0].code)} className={secondaryButtonClassName}>코드 복사</button>}
                    <button type="button" onClick={onClose} className={primaryButtonClassName}>로그인으로</button>
                </div>
            </>
        );
    }

    if (findMutation.isError && isRejectedWith(findMutation.error, notRegisteredMessage)) {
        return (
            <>
                <StepHeading titleId={titleId} title="등록된 센터가 없습니다" description="인증한 휴대폰 번호로 등록된 센터를 찾지 못했습니다. 가입할 때 사용한 번호를 확인해 주세요."/>
                <div className={buttonRowClassName}>
                    <button type="button" onClick={onClose} className={secondaryButtonClassName}>로그인으로</button>
                    <button type="button" onClick={onRestart} className={primaryButtonClassName}>번호 다시 입력</button>
                </div>
            </>
        );
    }

    if (verification.hasSentCode && !isChangingContact) {
        return (
            <form key="verify" onSubmit={event => {
                event.preventDefault();
                if (!verification.canSubmit || verification.isPending) return;
                verification.submit();
            }}>
                <StepHeading titleId={titleId} title="인증번호를 입력해 주세요" description={`${addHyphen(values.contact)}로 보낸 문자에서 번호를 확인해 주세요.`}/>
                <label htmlFor={`${fieldId}-verify`} className={`mt-[20px] tabular-nums ${authLabelClassName}`}>인증번호 · 남은 시간 {formatRemainingTime(verification.remainingSeconds).padStart(5, '0')}</label>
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
                    <button type="submit" disabled={!verification.canSubmit || verification.isPending} className={primaryButtonClassName}>인증 후 코드 확인</button>
                </div>
                <button type="button" onClick={() => setIsChangingContact(true)} className={`mt-[14px] block w-full cursor-pointer text-center font-bold ${captionClassName} ${tertiaryTextClassName}`}>번호 변경</button>
            </form>
        );
    }

    const canSend = Regex.MOBILE.test(values.contact) && !verification.isPending;
    return (
        <form key="contact" onSubmit={event => {
            event.preventDefault();
            if (!canSend) return;
            setIsChangingContact(false);
            verification.sendCode();
        }}>
            <StepHeading titleId={titleId} title="헬스장 코드를 찾아드릴게요" description="센터에 등록한 대표자 휴대폰 번호를 입력해 주세요."/>
            <label htmlFor={`${fieldId}-contact`} className={`mt-[20px] ${authLabelClassName}`}>대표자 휴대폰 번호</label>
            <ContactInput isMobile control={control} name="contact" id={`${fieldId}-contact`} labelClassName="mt-[4.33px] block" className={authInputClassName}/>
            <div className={buttonRowClassName}>
                <button type="button" onClick={onClose} className={secondaryButtonClassName}>취소</button>
                <button type="submit" disabled={!canSend} className={primaryButtonClassName}>인증번호 받기</button>
            </div>
        </form>
    );
}
