'use client';

import {useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import {NotRegisteredModal} from "@/components/app/SignInResultModals";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import trainerContactVerificationsApi from "@/lib/api/trainer/trainerContactVerificationsApi";
import {SIGN_IN_SIGNED_IN} from "@/lib/util/constants";

const defaultValues = {
    contact: '',
    code: '',
};

const signUpPath = '/trainer/sign-up';

export default function TrainerSignInForm() {
    const {control, setValue, setFocus, watch, resetField, handleSubmit} = useForm({defaultValues});
    const contact = watch('contact');
    const code = watch('code');
    const {login} = useAuth('trainer');

    const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const signInMutation = useMutation({
        mutationFn: () => trainerAuthApi.signIn({contact}),
        onSuccess: (response) => {
            const signInData = response.data.data;

            if (signInData.result === SIGN_IN_SIGNED_IN) {
                setIsLeaving(true);
                return login(signInData.trainer, signInData.token, null, {replace: true});
            }
            setIsNotRegisteredOpen(true);
        },
    });

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: signInMutation, verificationApi: trainerContactVerificationsApi, autoAdvance: true});

    const clearContact = () => {
        setValue('contact', '');
        setFocus('contact');
    };

    return (
        <form onSubmit={handleSubmit(() => verification.submit())}>
            <ContactField id="trainer-sign-in-contact" control={control} name="contact" onClear={clearContact} className="mt-[32px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="trainer-sign-in-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            <InfoCard variant="signIn" className="mt-[14px]">
                받지 못한 경우 통신사 차단 설정을 확인해주세요.
            </InfoCard>

            <VerificationCodeButton disabled={!verification.canSubmit || verification.isPending || isLeaving}>
                {verification.isCodeStep ? '로그인' : '인증번호 받기'}
            </VerificationCodeButton>

            <NotRegisteredModal isOpen={isNotRegisteredOpen} onClose={() => setIsNotRegisteredOpen(false)} contact={contact} signUpPath={signUpPath}/>
        </form>
    );
}
