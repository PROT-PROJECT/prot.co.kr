'use client';

import {useId, useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ContactField from "@/components/app/ContactField";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import socialAuthApi from "@/lib/api/socialAuthApi";

// 번호 없는 회원(카카오, Apple 로 가입)이 헬스장을 연결하기 전에 휴대폰 번호를 인증한다
// 첫 안내는 Figma 로그인 / 첫 인증 안내. 번호 입력은 시안이 없어 로그인의 입력칸을 모달에 둔다

function ContactForm({onVerified}) {
    const {control, setValue, setFocus, watch, resetField, handleSubmit} = useForm({defaultValues: {contact: '', code: ''}});
    const contact = watch('contact');
    const code = watch('code');
    const {updateUser, logout} = useAuth();

    const saveMutation = useMutation({
        mutationFn: () => socialAuthApi.saveContact({contact}),
        onSuccess: () => {
            updateUser({contact});
            onVerified();
        },
    });

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: saveMutation, autoAdvance: true});
    const isDisabled = !verification.canSubmit || verification.isPending;

    const clearContact = () => {
        setValue('contact', '');
        setFocus('contact');
    };

    return (
        <form onSubmit={handleSubmit(() => verification.submit())} className="w-full">
            <ContactField id="gym-contact" control={control} name="contact" onClear={clearContact}/>
            {/* 이미 다른 계정이 쓰는 번호면 저장이 거절된다. 계정을 합치지 않아 그 계정으로 로그인할 길을 준다 */}
            {saveMutation.isError && (
                <button type="button" onClick={() => logout({nextPath: '/sign-in', replace: true})} className={`mt-[14px] w-full ${modalButtonClassName} ${secondaryButtonClassName}`}>
                    기존 계정으로 로그인
                </button>
            )}
            {verification.hasSentCode && (
                <VerificationCodeField id="gym-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}
            <button type="submit" disabled={isDisabled} className={`mt-[16px] w-full ${modalButtonClassName} ${isDisabled ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>
                {verification.isCodeStep ? '인증 완료' : '인증번호 받기'}
            </button>
        </form>
    );
}

export default function ContactRequiredModal({isOpen, onClose, onVerified}) {
    const titleId = useId();
    const [isFormShown, setIsFormShown] = useState(false);

    const close = () => {
        setIsFormShown(false);
        onClose();
    };

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <StateModalHeading titleId={titleId} title="휴대폰 인증이 필요해요" gapClassName="gap-[8px]">처음 한 번만 휴대전화 인증이 필요해요. 다음에는 연결한 계정으로 바로 로그인해요.</StateModalHeading>

            {isOpen && isFormShown ? (
                <>
                    <ContactForm onVerified={() => {
                        setIsFormShown(false);
                        onVerified();
                    }}/>
                    <button type="button" onClick={close} className={`w-full ${modalButtonClassName} ${secondaryButtonClassName}`}>취소</button>
                </>
            ) : (
                <div className={stateModalButtonRowClassName}>
                    <button type="button" onClick={close} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>취소</button>
                    <button type="button" onClick={() => setIsFormShown(true)} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>휴대폰 인증</button>
                </div>
            )}
        </CenterModal>
    );
}
