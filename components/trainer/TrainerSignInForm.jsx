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
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import trainerContactVerificationsApi from "@/lib/api/trainer/trainerContactVerificationsApi";
import {SIGN_IN_NOT_REGISTERED, SIGN_IN_SIGNED_IN} from "@/lib/util/constants";
import {LAST_PROVIDER_KEY} from "@/lib/util/socialLogin";

// 트레이너앱 로그인 휴대폰 번호 입력과 인증. Figma 에 트레이너 로그인 화면이 없어 회원앱 로그인(SignInForm, 1:4790)과 같은 부품으로 그린다 (정해야할것 00-2)
// 아래 버튼: 인증번호 받기(POST /api/trainer/contact-verifications) → 인증번호 칸이 나오고 로그인(/verify 뒤 POST /api/trainer/sign-in)
// 휴대폰 번호를 11자리까지 넣으면 인증번호를 바로 보내고, 인증번호 6자리를 넣으면 바로 로그인한다. 아래 버튼도 그대로 누를 수 있다 (autoAdvance, 사용자 지시 12-07)
// 로그인이면 로그인 전에 보던 화면이나 트레이너 홈으로 간다. 가입 정보가 없으면 가입정보없음 모달에서 트레이너 가입으로 간다
// 탈퇴한 지 7일 안인 계정이면 계정 복구 모달을 띄운다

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
    // 탈퇴한 계정 모달. 닫는 전환 동안 카드가 남게 계정 값은 지우지 않는다
    const [isRestoreOpen, setIsRestoreOpen] = useState(false);
    const [withdrawnTrainer, setWithdrawnTrainer] = useState(null);
    // 로그인하고 다음 화면으로 넘어가는 중인지. useAuth.login 은 조금 기다린 뒤 이동해서, 그동안 버튼을 다시 누르면 이미 쓴 인증으로 다시 부르게 된다
    const [isLeaving, setIsLeaving] = useState(false);

    const signInMutation = useMutation({
        mutationFn: () => trainerAuthApi.signIn({contact}),
        onSuccess: (response) => {
            const signInData = response.data.data;

            if (signInData.result === SIGN_IN_SIGNED_IN) {
                // 첫 화면의 '최근 로그인' 표시
                localStorage.setItem(LAST_PROVIDER_KEY, 'phone');
                setIsLeaving(true);
                return login(signInData.trainer, signInData.token, null, {replace: true});
            }
            if (signInData.result === SIGN_IN_NOT_REGISTERED) return setIsNotRegisteredOpen(true);
            // 나머지는 탈퇴한 계정이다
            setWithdrawnTrainer({...signInData.withdrawn_trainer, restorable_until: signInData.restorable_until});
            setIsRestoreOpen(true);
        },
    });

    const restoreMutation = useMutation({
        mutationFn: () => trainerAuthApi.restore({contact}),
        onSuccess: (response) => {
            setIsLeaving(true);
            return login(response.data.data.trainer, response.data.data.token, null, {replace: true});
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

            {/* 트레이너 로그인 화면은 Figma 에 없어 회원앱 로그인과 같은 모양과 버튼 문구([인증번호 받기], [로그인])로 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 00-2 일부) */}
            <VerificationCodeButton disabled={!verification.canSubmit || verification.isPending || restoreMutation.isPending || isLeaving}>
                {verification.isCodeStep ? '로그인' : '인증번호 받기'}
            </VerificationCodeButton>

            <NotRegisteredModal isOpen={isNotRegisteredOpen} onClose={() => setIsNotRegisteredOpen(false)} contact={contact} signUpPath={signUpPath}/>
            <AccountRestoreModal isOpen={isRestoreOpen} onClose={() => setIsRestoreOpen(false)} withdrawnUser={withdrawnTrainer} onRestore={() => restoreMutation.mutate()} isRestoring={restoreMutation.isPending || isLeaving} description="퇴사한 헬스장의 권한은 돌아오지 않아요" restoreLabel="계정 복구하기"/>
        </form>
    );
}
