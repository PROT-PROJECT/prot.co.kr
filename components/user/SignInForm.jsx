'use client';

import {useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import {AccountRestoreModal, NotRegisteredModal} from "@/components/app/SignInResultModals";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import authApi from "@/lib/api/authApi";
import {SIGN_IN_NOT_REGISTERED, SIGN_IN_SIGNED_IN} from "@/lib/util/constants";
import {getSignedInPath} from "@/lib/util/utils";

const defaultValues = {
    contact: '',
    code: '',
};

export default function SignInForm() {
    const {control, setValue, setFocus, watch, resetField, handleSubmit} = useForm({defaultValues});
    const contact = watch('contact');
    const code = watch('code');
    const {login} = useAuth();

    const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(false);
    const [isRestoreOpen, setIsRestoreOpen] = useState(false);
    const [withdrawnUser, setWithdrawnUser] = useState(null);
    const [isLeaving, setIsLeaving] = useState(false);

    const signIn = (user, token) => {
        setIsLeaving(true);
        return login(user, token, getSignedInPath(user, null), {replace: true});
    };

    const signInMutation = useMutation({
        mutationFn: () => authApi.signIn({contact}),
        onSuccess: (response) => {
            const signInData = response.data.data;

            if (signInData.result === SIGN_IN_SIGNED_IN) return signIn(signInData.user, signInData.token);

            if (signInData.result === SIGN_IN_NOT_REGISTERED) {
                setIsNotRegisteredOpen(true);
                return;
            }
            setWithdrawnUser(signInData.withdrawn_user);
            setIsRestoreOpen(true);
        },
    });

    const restoreMutation = useMutation({
        mutationFn: () => authApi.restore({contact}),
        onSuccess: (response) => signIn(response.data.data.user, response.data.data.token),
    });

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: signInMutation, autoAdvance: true});

    const clearContact = () => {
        setValue('contact', '');
        setFocus('contact');
    };

    return (
        <form onSubmit={handleSubmit(() => verification.submit())}>
            <ContactField id="sign-in-contact" control={control} name="contact" onClear={clearContact} className="mt-[32px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="sign-in-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            <InfoCard variant="signIn" className="mt-[14px]">
                받지 못한 경우 통신사 차단 설정을 확인해주세요.
            </InfoCard>

            <VerificationCodeButton disabled={!verification.canSubmit || verification.isPending || restoreMutation.isPending || isLeaving}>
                {verification.isCodeStep ? '로그인' : '인증번호 받기'}
            </VerificationCodeButton>

            <NotRegisteredModal isOpen={isNotRegisteredOpen} onClose={() => setIsNotRegisteredOpen(false)} contact={contact}/>
            <AccountRestoreModal isOpen={isRestoreOpen} onClose={() => setIsRestoreOpen(false)} withdrawnUser={withdrawnUser} onRestore={() => restoreMutation.mutate()} isRestoring={restoreMutation.isPending || isLeaving}/>
        </form>
    );
}
